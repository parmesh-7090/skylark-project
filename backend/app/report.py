from typing import Dict, Any, List

def generate_markdown_report(kpis: Dict[str, Any], chart_data: Dict[str, Any]) -> str:
    """
    Generates a structured markdown business intelligence leadership report.
    """
    # 1. Executive Summary Analysis
    health_status = "STABLE"
    health_color = "🟢"
    summary_text = ""
    
    delay_rate = kpis["delayed_work_orders_percentage"]
    if delay_rate > 30.0:
        health_status = "CRITICAL WARNING"
        health_color = "🔴"
        summary_text = "Operational risks are elevated due to severe project backlogs. Immediate resource re-allocation is required to clear bottlenecks."
    elif delay_rate > 10.0:
        health_status = "ATTENTION REQUIRED"
        health_color = "🟡"
        summary_text = "Moderate project delays detected in operations. Minor adjustment in assignment load and task prioritization is recommended."
    else:
        summary_text = "All operations are performing efficiently with negligible delays. Pipeline momentum remains robust."

    report = f"""# Executive Leadership Report: FounderAI BI
**Report Reference Date:** July 27, 2026
**Operational Health Status:** {health_color} **{health_status}**

---

## 1. Executive Summary
FounderAI has compiled and cleaned data from the **Deals** and **Work Orders** boards. Currently, the company maintains a total pipeline of **${kpis['total_pipeline_value']:,.2f}** with **${kpis['total_revenue_won']:,.2f}** in closed won revenue. 

{summary_text}

---

## 2. Key Performance Indicators (KPIs)
The table below outlines our financial and operational health metrics.

| Metric | Current Standing | Status / Benchmark |
| :--- | :--- | :--- |
| **Total Pipeline Value** | ${kpis['total_pipeline_value']:,.2f} | {kpis['total_deals_count']} active contracts |
| **Closed Won Revenue** | ${kpis['total_revenue_won']:,.2f} | Target achieved to date |
| **Total Operational Cost** | ${kpis['total_operational_cost']:,.2f} | Across all work orders |
| **Won Net Profit Margin** | {kpis['net_profit_margin_won']:.1f}% | Health threshold: >70.0% |
| **Delayed Work Orders** | {kpis['delayed_work_orders_count']} items | {kpis['delayed_work_orders_percentage']:.1f}% overall delay rate |

---

## 3. Sector & Market Segment Analysis
Review of revenue contributions and profitability margins across business sectors:

| Industry Sector | Deal Count | Sector Total Value | Estimated Cost | Net Margin % |
| :--- | :---: | :---: | :---: | :---: |
"""
    for sector in chart_data["sector_performance"]:
        report += f"| {sector['sector']} | {sector['count']} | ${sector['value']:,.2f} | ${sector['operational_cost']:,.2f} | {sector['margin_percentage']:.1f}% |\n"

    report += """
---

## 4. Operational Risk & Delay Register
The following work orders have breached their due dates and are flagged as active risks:

"""
    if kpis['delayed_work_orders_count'] > 0:
        report += "| Work Order | Client / Deal Ref | Assigned To | Due Date | Est. Cost |\n"
        report += "| :--- | :--- | :--- | :---: | :---: |\n"
        for wo in chart_data["delayed_work_orders"]:
            report += f"| {wo['name']} | {wo['deal_reference']} | {wo['assigned_to']} | `{wo['due_date']}` | ${wo['operational_cost']:,.2f} |\n"
    else:
        report += "*No active overdue items in the operational queue.*\n"

    report += """
---

## 5. Team Resource Workload
Distribution of work orders and bottlenecks by team member:

| Owner / Assignee | Assigned Tasks | Overdue Tasks | Combined Ops Cost |
| :--- | :---: | :---: | :---: |
"""
    for member in chart_data["team_performance"]:
        report += f"| {member['assigned_to']} | {member['work_orders_count']} | {member['delayed_count']} | ${member['total_operational_cost']:,.2f} |\n"

    report += """
---

## 6. Strategic Recommendations & Actions

1. """
    if delay_rate > 15.0:
        # Identify bottleneck team member
        max_delayed = 0
        bottleneck_name = "Unassigned"
        for member in chart_data["team_performance"]:
            if member["delayed_count"] > max_delayed:
                max_delayed = member["delayed_count"]
                bottleneck_name = member["assigned_to"]
        report += f"**Operational Bottleneck Mitigation:** Re-allocate workload away from **{bottleneck_name}** who is currently carrying {max_delayed} delayed tasks. Re-assign to under-utilized resources.\n"
    else:
        report += "**Maintain Operational Rhythm:** Current operational metrics are stable. Ensure upcoming milestone handovers remain structured.\n"

    # Margin check
    low_margin_sectors = [s["sector"] for s in chart_data["sector_performance"] if s["margin_percentage"] < 70.0]
    if low_margin_sectors:
        report += f"2. **Margin Optimization:** Sector(s) **{', '.join(low_margin_sectors)}** exhibit margins below the target threshold. Review delivery efficiency or increase contract base rates in these sectors.\n"
    else:
        report += "2. **Sector Health:** Profit margins across all sectors are healthy and exceeding target guidelines.\n"

    # Pipeline check
    lead_deals = [d["name"] for d in chart_data.get("pipeline_by_stage", []) if d.get("stage") in ("Lead", "Proposal")]
    if lead_deals:
        report += "3. **Sales Acceleration:** Focus sales reps on pushing early-stage deals (leads & proposals) forward to boost closing velocity for next month.\n"
    else:
        report += "3. **Deal Sourcing:** Pipeline has high concentration of late-stage deals. Initiate new marketing campaigns to load early-stage pipeline.\n"

    report += "\n***\n*Document generated automatically by FounderAI BI Report Engine.*"
    return report
