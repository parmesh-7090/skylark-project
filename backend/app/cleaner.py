import re
from datetime import datetime
from typing import List, Dict, Any
import pandas as pd

CURRENT_DATE_REF = datetime(2026, 7, 27)  # As per current metadata date context

def parse_monetary_value(val: Any) -> float:
    """
    Parses messy numeric and monetary strings into float values.
    Examples:
      - " $150,000 " -> 150000.0
      - "$75k" -> 75000.0
      - "250000" -> 250000.0
      - None / "N/A" -> 0.0
    """
    if val is None:
        return 0.0
    val_str = str(val).strip().lower()
    if val_str in ("n/a", "none", "null", ""):
        return 0.0
        
    # Extract numeric content
    # Handle 'k' multiplier
    multiplier = 1.0
    if val_str.endswith("k"):
        multiplier = 1000.0
        val_str = val_str[:-1]
        
    # Remove $, commas, spaces
    val_str = re.sub(r"[^\d\.]", "", val_str)
    
    try:
        return float(val_str) * multiplier if val_str else 0.0
    except ValueError:
        return 0.0

def parse_date(date_val: Any) -> str:
    """
    Normalizes messy dates to YYYY-MM-DD.
    Formats:
      - "2026-07-15"
      - "27/07/2026"
      - "12-08-2026"
      - "  2026-09-10  "
      - None -> "N/A"
    """
    if date_val is None:
        return "N/A"
    date_str = str(date_val).strip()
    if date_str in ("n/a", "none", "null", ""):
        return "N/A"
        
    # Try parsing different common formats
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%Y/%m/%d"):
        try:
            dt = datetime.strptime(date_str, fmt)
            return dt.strftime("%Y-%m-%d")
        except ValueError:
            continue
            
    # Try using pandas fallback if formats fail
    try:
        dt = pd.to_datetime(date_str)
        if not pd.isna(dt):
            return dt.strftime("%Y-%m-%d")
    except Exception:
        pass
        
    return "N/A"

def normalize_text_capitalization(val: Any) -> str:
    """
    Strips whitespace and title-cases categories.
    """
    if val is None:
        return "Unknown"
    text_str = str(val).strip()
    if text_str in ("n/a", "none", "null", ""):
        return "Unknown"
    
    # Capitalize first letter of each word
    return text_str.title()

def clean_deals(raw_deals: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Cleans raw Deals list.
    """
    cleaned = []
    for d in raw_deals:
        raw_val = d.get("value")
        raw_close = d.get("close_date")
        raw_sector = d.get("sector")
        raw_stage = d.get("stage")
        raw_owner = d.get("owner")
        
        # Build cleaned version
        cleaned_deal = {
            "id": d.get("id"),
            "name": d.get("name").strip() if d.get("name") else "Unnamed Deal",
            "value": parse_monetary_value(raw_val),
            "close_date": parse_date(raw_close),
            "sector": normalize_text_capitalization(raw_sector),
            "stage": normalize_text_capitalization(raw_stage),
            "owner": str(raw_owner).strip() if raw_owner else "Unassigned"
        }
        
        # Standardize sectors to match core segments if text is slightly off
        if cleaned_deal["sector"].lower() in ("tech", "technology"):
            cleaned_deal["sector"] = "Technology"
            
        cleaned.append(cleaned_deal)
    return cleaned

def clean_work_orders(
    raw_wos: List[Dict[str, Any]], cleaned_deals: List[Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """
    Cleans raw Work Orders list and links them to the Deals board.
    """
    cleaned = []
    
    # Map deal name to its ID
    deal_name_map = {d["name"].lower(): d["id"] for d in cleaned_deals}
    
    for wo in raw_wos:
        raw_cost = wo.get("operational_cost")
        raw_due = wo.get("due_date")
        raw_status = wo.get("status")
        raw_assigned = wo.get("assigned_to")
        deal_ref = wo.get("deal_reference", "")
        
        cleaned_due_date = parse_date(raw_due)
        cleaned_status = normalize_text_capitalization(raw_status)
        if cleaned_status.replace(" ", "") in ("In-Progress", "Inprogress"):
            cleaned_status = "In Progress"
            
        # Determine delay status
        is_delayed = False
        if cleaned_status != "Completed" and cleaned_due_date != "N/A":
            try:
                due_dt = datetime.strptime(cleaned_due_date, "%Y-%m-%d")
                if due_dt < CURRENT_DATE_REF:
                    is_delayed = True
            except ValueError:
                pass
                
        # Link to Deal ID
        deal_id = None
        if deal_ref:
            deal_ref_clean = str(deal_ref).strip().lower()
            # Try exact mapping
            if deal_ref_clean in deal_name_map:
                deal_id = deal_name_map[deal_ref_clean]
            else:
                # Try fuzzy matching (substring)
                for name, d_id in deal_name_map.items():
                    if deal_ref_clean in name or name in deal_ref_clean:
                        deal_id = d_id
                        break
                        
        cleaned_wo = {
            "id": wo.get("id"),
            "name": wo.get("name").strip() if wo.get("name") else "Unnamed Work Order",
            "deal_reference": str(deal_ref).strip() if deal_ref else "Unknown",
            "deal_id": deal_id,
            "status": cleaned_status,
            "due_date": cleaned_due_date,
            "assigned_to": str(raw_assigned).strip() if raw_assigned else "Unassigned",
            "operational_cost": parse_monetary_value(raw_cost),
            "is_delayed": is_delayed
        }
        cleaned.append(cleaned_wo)
        
    return cleaned
