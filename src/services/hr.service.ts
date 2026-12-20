import { readDb, writeDb } from "@/lib/db";
import { makeId, roundMoney, todayDate } from "@/lib/formatters";
import type {
  AttendanceRecord,
  AttendanceRecordAttendanceStatus,
  Employee,
  EmployeeEmployeeType,
  SalaryRecord,
  SupportRecord,
  WorkSchedule,
  WorkScheduleShiftType,
} from "@/types/erp";

export async function createEmployee(input: {
  store_id: string;
  name: string;
  employee_type: EmployeeEmployeeType;
  department: string;
  phone: string;
  skills: string | null;
}): Promise<Employee> {
  const db = await readDb();
  const emp: Employee = {
    id: makeId("EMP"),
    store_id: input.store_id,
    name: input.name,
    employee_type: input.employee_type,
    department: input.department,
    phone: input.phone,
    hire_date: todayDate(),
    employment_status: "ACTIVE",
    skills: input.skills || null,
  };
  db.employees.push(emp);
  await writeDb(db);
  return emp;
}

export async function createWorkSchedule(input: {
  employee_id: string;
  store_id: string;
  work_date: string;
  shift_type: WorkScheduleShiftType;
  start_time: string;
  end_time: string;
  department: string;
}): Promise<WorkSchedule> {
  const db = await readDb();
  if (!db.employees.some((e) => e.id === input.employee_id)) {
    throw new Error(`找不到員工 ${input.employee_id}`);
  }
  if(input.start_time>=input.end_time||db.work_schedules.some(x=>x.employee_id===input.employee_id&&x.work_date===input.work_date&&x.start_time<input.end_time&&x.end_time>input.start_time))throw Error("排班時段錯誤或與既有班次重疊");const schedule: WorkSchedule = {
    id: makeId("SCH"),
    ...input,
  };
  db.work_schedules.unshift(schedule);
  await writeDb(db);
  return schedule;
}

export async function recordAttendance(input: {
  employee_id: string;
  schedule_id: string;
  clock_in: string;
  clock_out: string;
  actual_work_hours: number;
  attendance_status: AttendanceRecordAttendanceStatus;
}): Promise<AttendanceRecord> {
  const db = await readDb();
  if(!Number.isFinite(input.actual_work_hours)||input.actual_work_hours<=0||input.actual_work_hours>24||db.attendance_records.some(x=>x.schedule_id===input.schedule_id))throw Error("工時錯誤或此班次已登錄");const overtimeHours = roundMoney(Math.max(0, input.actual_work_hours - 8));
  const record: AttendanceRecord = {
    id: makeId("ATT"),
    employee_id: input.employee_id,
    schedule_id: input.schedule_id,
    clock_in: input.clock_in,
    clock_out: input.clock_out,
    actual_work_hours: roundMoney(input.actual_work_hours),
    overtime_hours: overtimeHours,
    attendance_status: input.attendance_status,
  };
  db.attendance_records.unshift(record);
  await writeDb(db);
  return record;
}

export async function createSupportRecord(input: {
  employee_id: string;
  original_store_id: string;
  support_store_id: string;
  original_department: string;
  support_department: string;
  support_date: string;
  start_time: string;
  end_time: string;
  support_hours: number;
}): Promise<SupportRecord> {
  const db = await readDb();
  if (input.original_store_id === input.support_store_id && input.original_department === input.support_department) {
    throw new Error("跨店／跨部門支援不可與原門市及原部門完全相同");
  }
  const support: SupportRecord = {
    id: makeId("SUPP"),
    ...input,
    support_hours: roundMoney(input.support_hours),
    support_status: "APPROVED",
  };
  db.support_records.unshift(support);
  await writeDb(db);
  return support;
}

export async function createSalaryRecord(input: {
  employee_id: string;
  salary_year: number;
  salary_month: number;
  base_salary: number | null;
  hourly_rate: number | null;
  total_work_hours: number;
  overtime_hours: number;
  overtime_pay: number;
  attendance_bonus: number;
  other_allowance: number;
  total_deduction: number;
  confirm_immediately?: boolean;
}): Promise<SalaryRecord> {
  const db = await readDb();
  if(db.salary_records.some(x=>x.employee_id===input.employee_id&&x.salary_year===input.salary_year&&x.salary_month===input.salary_month))throw Error("本月已有薪資單");const emp = db.employees.find((e) => e.id === input.employee_id);
  if (!emp) throw new Error(`找不到員工 ${input.employee_id}`);

  const baseComp =
    emp.employee_type === "FULL_TIME"
      ? roundMoney(input.base_salary ?? 0)
      : roundMoney((input.hourly_rate ?? 0) * input.total_work_hours);

  const netSalary = roundMoney(
    baseComp + input.overtime_pay + input.attendance_bonus + input.other_allowance - input.total_deduction
  );

  const salary: SalaryRecord = {
    id: `SAL-${input.salary_year}${String(input.salary_month).padStart(2, "0")}-${emp.id.replace("-", "")}-${Math.floor(10 + Math.random() * 89)}`,
    employee_id: emp.id,
    store_id: emp.store_id,
    salary_year: input.salary_year,
    salary_month: input.salary_month,
    base_salary: emp.employee_type === "FULL_TIME" ? roundMoney(input.base_salary ?? 0) : null,
    hourly_rate: emp.employee_type === "PART_TIME" ? roundMoney(input.hourly_rate ?? 0) : null,
    total_work_hours: roundMoney(input.total_work_hours),
    overtime_hours: roundMoney(input.overtime_hours),
    overtime_pay: roundMoney(input.overtime_pay),
    attendance_bonus: roundMoney(input.attendance_bonus),
    other_allowance: roundMoney(input.other_allowance),
    total_deduction: roundMoney(input.total_deduction),
    net_salary: netSalary,
    payment_status: input.confirm_immediately ? "CONFIRMED" : "DRAFT",
  };
  db.salary_records.unshift(salary);
  await writeDb(db);
  return salary;
}

export async function confirmSalaryRecord(id: string): Promise<SalaryRecord> {
  const db = await readDb();
  const salary = db.salary_records.find((s) => s.id === id);
  if (!salary) throw new Error(`找不到薪資單 ${id}`);
  if (salary.payment_status === "PAID") {
    throw new Error("已撥款之薪資單不可變更狀態");
  }
  // TODO [Cross-Module -> Finance]: 薪資確認為 CONFIRMED 後，由財務模組執行 payroll_payments 撥款與 PAYROLL 傳票入帳
  salary.payment_status = "CONFIRMED";
  await writeDb(db);
  return salary;
}
