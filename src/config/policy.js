// Retention times the backend really enforces. They are not editable: change them in the backend first,
// then here, so the policy pages never promise something the server does not do.
export const POLICY = {
  reportKeptDays: 30, // report and improved resume are deleted after this
  checkoutKeptHours: 72, // unfinished checkouts are deleted after this
}
