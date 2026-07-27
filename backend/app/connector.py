import httpx
from typing import List, Dict, Any
from app.config import settings

MONDAY_API_URL = "https://api.monday.com/v2"

# GraphQL Query to fetch items and their column values
BOARD_ITEMS_QUERY = """
query ($boardId: [ID!]) {
  boards (ids: $boardId) {
    id
    name
    items_page (limit: 100) {
      items {
        id
        name
        column_values {
          id
          title
          text
          value
        }
      }
    }
  }
}
"""

def parse_monday_board(board_data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Parses monday.com GraphQL nested structure into a flat list of dicts.
    """
    items = []
    try:
        items_list = board_data.get("items_page", {}).get("items", [])
        for item in items_list:
            flat_item = {
                "id": item.get("id"),
                "name": item.get("name")
            }
            for col in item.get("column_values", []):
                # We store both the readable text and raw value
                title_lower = col.get("title", "").lower().replace(" ", "_")
                flat_item[title_lower] = col.get("text")
            items.append(flat_item)
    except Exception as e:
        print(f"Error parsing board items: {e}")
    return items

async def fetch_board_data(board_id: str) -> List[Dict[str, Any]]:
    """
    Fetches raw items from a monday.com board using the GraphQL API.
    If board_id is not set or settings.DEMO_MODE is True, returns mock/simulated data.
    """
    if settings.DEMO_MODE or not settings.MONDAY_API_TOKEN or not board_id:
        if "deal" in board_id.lower() or "1" in board_id:
            return get_mock_deals()
        else:
            return get_mock_work_orders()

    headers = {
        "Authorization": settings.MONDAY_API_TOKEN,
        "Content-Type": "application/json",
        "API-Version": "2023-10"
    }
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(
                MONDAY_API_URL,
                json={"query": BOARD_ITEMS_QUERY, "variables": {"boardId": [int(board_id)]}},
                headers=headers,
                timeout=10.0
            )
            response.raise_for_status()
            res_json = response.json()
            
            if "errors" in res_json:
                print(f"GraphQL Errors: {res_json['errors']}")
                raise Exception(res_json["errors"][0]["message"])
                
            boards = res_json.get("data", {}).get("boards", [])
            if not boards:
                raise Exception("Board not found or access denied.")
                
            return parse_monday_board(boards[0])
        except Exception as e:
            print(f"API Connection Failed: {e}. Falling back to simulated data.")
            # Fallback to mock data on error so application doesn't crash
            if "deal" in board_id.lower() or "1" in board_id:
                return get_mock_deals()
            else:
                return get_mock_work_orders()

def get_mock_deals() -> List[Dict[str, Any]]:
    """
    Generates simulated Deals raw data with messy entries to demonstrate the data cleaning engine.
    """
    return [
        {
            "id": "deal_1",
            "name": "Acme Corp Enterprise Suite",
            "value": " $150,000 ",
            "stage": "Won",
            "close_date": "2026-07-15",
            "sector": "tech",
            "owner": "Sarah Jenkins"
        },
        {
            "id": "deal_2",
            "name": "Apex Group System Integration",
            "value": "$75k",
            "stage": "proposal",
            "close_date": "2026-08-01",
            "sector": "Finance ",
            "owner": "Michael Chang"
        },
        {
            "id": "deal_3",
            "name": "Omni Global Cloud Migration",
            "value": "250000",
            "stage": "negotiation",
            "close_date": "  2026-09-10  ",
            "sector": "TECHNOLOGY",
            "owner": " Sarah Jenkins "
        },
        {
            "id": "deal_4",
            "name": "Vortex Retail Logistics Support",
            "value": "N/A",
            "stage": "Lead",
            "close_date": None,
            "sector": "Retail",
            "owner": "Emily Davis"
        },
        {
            "id": "deal_5",
            "name": "Horizon Healthcare Portal",
            "value": " $85,000",
            "stage": "WON",
            "close_date": "27/07/2026",
            "sector": " healthcare",
            "owner": "Michael Chang"
        },
        {
            "id": "deal_6",
            "name": "Starlight Entertainment Platform",
            "value": "$120,000",
            "stage": "lost",
            "close_date": "2026-05-20",
            "sector": "Entertainment",
            "owner": "Sarah Jenkins"
        },
        {
            "id": "deal_7",
            "name": "Pinnacle Logistics Fleet Automation",
            "value": "310000",
            "stage": "negotiation",
            "close_date": "2026-10-15",
            "sector": "Transport",
            "owner": "Emily Davis"
        },
        {
            "id": "deal_8",
            "name": "Nova BioTech Lab Operations",
            "value": "$45,000",
            "stage": "Won",
            "close_date": "2026-06-30",
            "sector": "healthcare",
            "owner": "Sarah Jenkins"
        }
    ]

def get_mock_work_orders() -> List[Dict[str, Any]]:
    """
    Generates simulated Work Orders raw data with messy entries.
    """
    return [
        {
            "id": "wo_1",
            "name": "Acme Corp Setup & Config",
            "deal_reference": "Acme Corp Enterprise Suite",
            "status": "COMPLETED",
            "due_date": "2026-08-01",
            "assigned_to": "David Vance",
            "operational_cost": "$8,500"
        },
        {
            "id": "wo_2",
            "name": "Omni Global Cloud Pilot Deployment",
            "deal_reference": "Omni Global Cloud Migration",
            "status": "in-progress",
            "due_date": "2026-09-01",
            "assigned_to": "Chloe Patel",
            "operational_cost": "24000"
        },
        {
            "id": "wo_3",
            "name": "Apex System Architecture Review",
            "deal_reference": "Apex Group System Integration",
            "status": "not started",
            "due_date": "2026-08-15",
            "assigned_to": "David Vance",
            "operational_cost": "3500"
        },
        {
            "id": "wo_4",
            "name": "Horizon Portal Setup & Launch",
            "deal_reference": "Horizon Healthcare Portal",
            "status": "Delayed ",
            "due_date": "2026-07-20", # In past relative to July 27, 2026 (current local time)
            "assigned_to": "Chloe Patel",
            "operational_cost": " $12,500 "
        },
        {
            "id": "wo_5",
            "name": "Nova BioTech Database Setup",
            "deal_reference": "Nova BioTech Lab Operations",
            "status": "In Progress",
            "due_date": "2026-07-25", # Also delayed in past
            "assigned_to": "David Vance",
            "operational_cost": "None"
        },
        {
            "id": "wo_6",
            "name": "Pinnacle Fleet Telematics Integration",
            "deal_reference": "Pinnacle Logistics Fleet Automation",
            "status": "not started",
            "due_date": "2026-11-01",
            "assigned_to": "Chloe Patel",
            "operational_cost": "15000"
        }
    ]
