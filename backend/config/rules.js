// Library rules - change these numbers to match your school's policy
const rules = {
LOAN_DAYS: 14, // how many days a student can keep a book
MAX_ACTIVE_LOANS: 3, // max books a student can hold at once
FINE_PER_DAY: 10, // fine (Rs.) for each late day
MAX_UNPAID_FINE: 100, // students with more unpaid fines than this cannot borrow
MAX_RESERVATIONS: 3, // max active reservations per student
HOLD_DAYS: 3, // days a reserved book is kept for the student after it comes back
};
export default rules;