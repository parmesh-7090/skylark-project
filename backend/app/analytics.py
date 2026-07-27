import pandas as pd
from typing import List, Dict, Any

def compute_kpis(deals: List[Dict[str, Any]], work_orders: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Computes key performance indicators (KPIs) from cleaned datasets.
    """
    df_deals = pd.DataFrame(deals)
    df_wo = pd.DataFrame(work_orders)
    
    kpis = {
        "total_pipeline_value": 0.0,
        "total_revenue_won": 0.0,
        "total_operational_cost": 0.0,
        "total_deals_count": len(deals),
        "total_work_orders_count": len(work_orders),
        "net_profit_margin_won": 0.0,
        "delayed_work_orders_count": 0,
        "delayed_work_orders_percentage": 0.0
    }
    
    if not df_deals.empty:
        kpis["total_pipeline_value"] = float(df_deals["value"].sum())
        kpis["total_revenue_won"] = float(df_deals[df_deals["stage"] == "Won"]["value"].sum())
        
    if not df_wo.empty:
        kpis["total_operational_cost"] = float(df_wo["operational_cost"].sum())
        delayed_count = int(df_wo[df_wo["is_delayed"] == True].shape[0])
        kpis["delayed_work_orders_count"] = delayed_count
        kpis["delayed_work_orders_percentage"] = float((delayed_count / len(work_orders)) * 100) if len(work_orders) > 0 else 0.0
        
    # Net profit margin on won deals
    # Match operational cost of won deals
    if not df_deals.empty and not df_wo.empty:
        won_deal_ids = df_deals[df_deals["stage"] == "Won"]["id"].tolist()
        won_wo_costs = df_wo[df_wo["deal_id"].isin(won_deal_ids)]["operational_cost"].sum()
        won_revenue = kpis["total_revenue_won"]
        if won_revenue > 0:
            kpis["net_profit_margin_won"] = float(((won_revenue - won_wo_costs) / won_revenue) * 100)
        else:
            kpis["net_profit_margin_won"] = 0.0
            
    return kpis

def compute_chart_data(deals: List[Dict[str, Any]], work_orders: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Computes analytical dataset breakdowns for charts.
    """
    df_deals = pd.DataFrame(deals)
    df_wo = pd.DataFrame(work_orders)
    
    # 1. Pipeline Breakdown by Stage
    pipeline_by_stage = []
    if not df_deals.empty:
        grouped = df_deals.groupby("stage").agg(
            value=("value", "sum"),
            count=("id", "count")
        ).reset_index()
        pipeline_by_stage = grouped.to_dict(orient="records")
        
    # 2. Sector Performance (Revenue and Margin)
    sector_performance = []
    if not df_deals.empty:
        if df_wo.empty:
            grouped = df_deals.groupby("sector").agg(
                value=("value", "sum"),
                count=("id", "count")
            ).reset_index()
            # Mock empty costs
            grouped["operational_cost"] = 0.0
            grouped["margin_percentage"] = 100.0
            sector_performance = grouped.to_dict(orient="records")
        else:
            # Merge deals and work orders to calculate operational margins per sector
            df_merged = pd.merge(
                df_deals, 
                df_wo, 
                left_on="id", 
                right_on="deal_id", 
                how="left", 
                suffixes=("_deal", "_wo")
            )
            df_merged["operational_cost"] = df_merged["operational_cost"].fillna(0.0)
            
            # Aggregate per sector
            # Sum of deal values (unique deals per sector)
            unique_deals = df_deals.groupby("sector").agg(
                value=("value", "sum"),
                count=("id", "count")
            ).reset_index()
            
            # Sum of operational costs per sector
            costs_per_sector = df_merged.groupby("sector")["operational_cost"].sum().reset_index()
            
            merged_stats = pd.merge(unique_deals, costs_per_sector, on="sector")
            merged_stats["margin_percentage"] = merged_stats.apply(
                lambda row: ((row["value"] - row["operational_cost"]) / row["value"] * 100) if row["value"] > 0 else 0.0,
                axis=1
            )
            sector_performance = merged_stats.to_dict(orient="records")

    # 3. Work Orders Status Breakdown
    work_orders_by_status = []
    if not df_wo.empty:
        grouped = df_wo.groupby("status").agg(
            count=("id", "count")
        ).reset_index()
        work_orders_by_status = grouped.to_dict(orient="records")
        
    # 4. Resource Allocation / Team Bottlenecks
    team_performance = []
    if not df_wo.empty:
        grouped = df_wo.groupby("assigned_to").agg(
            work_orders_count=("id", "count"),
            delayed_count=("is_delayed", "sum"),
            total_operational_cost=("operational_cost", "sum")
        ).reset_index()
        team_performance = grouped.to_dict(orient="records")
        
    # 5. List of Delayed Work Orders
    delayed_work_orders = []
    if not df_wo.empty:
        delayed_df = df_wo[df_wo["is_delayed"] == True]
        delayed_work_orders = delayed_df.to_dict(orient="records")

    return {
        "pipeline_by_stage": pipeline_by_stage,
        "sector_performance": sector_performance,
        "work_orders_by_status": work_orders_by_status,
        "team_performance": team_performance,
        "delayed_work_orders": delayed_work_orders
    }
