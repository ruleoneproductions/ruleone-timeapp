export async function mapRowsToFinanceTimesheets(appRows){
  const headers = await (await fetch('/src/finance/headers.timesheets.json')).json()
  return appRows.map(appRow => {
    const row = Object.fromEntries(headers.map(h => [h, ""]))
    const total_hours = (appRow.bhr_h||0) + (appRow.x15_h||0) + (appRow.x2_h||0)
    const overtime_hours = (appRow.x15_h||0) + (appRow.x2_h||0)
    const setIf = (h, v) => { if (h in row) row[h] = v }
    setIf("TimesheetID","")
    setIf("FreelancerID", appRow.freelancer_id||"")
    setIf("FreelancerName", appRow.freelancer_name||"")
    setIf("ProjectID", appRow.project_id||"")
    setIf("ProjectName", appRow.project_name||"")
    setIf("Task/Role", appRow.task_role||"")
    setIf("Date", appRow.date)
    setIf("StartTime", appRow.clock_in)
    setIf("EndTime", appRow.clock_out)
    setIf("BreakMinutes", appRow.breaks_m)
    setIf("HoursWorked", Number(total_hours.toFixed(2)))
    setIf("OvertimeHours", Number(overtime_hours.toFixed(2)))
    setIf("RateType", "Hourly")
    setIf("HourlyRate", appRow.rate)
    setIf("DayRate", "")
    setIf("Currency", "GBP")
    setIf("Notes", appRow.notes||"")
    setIf("ApprovalStatus", appRow.approved ? "Approved" : "Pending")
    return row
  })
}
