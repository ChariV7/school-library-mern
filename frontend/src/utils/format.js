export const formatDate = (date) =>
date
? new Date(date).toLocaleDateString("en-GB", {
day: "numeric",
month: "short",
year: "numeric",
})
: "-";
// Days from today until a date (negative = in the past)
export const daysUntil = (date) => {
const start = new Date();
start.setHours(0, 0, 0, 0);
const end = new Date(date);
end.setHours(0, 0, 0, 0);
return Math.round((end - start) / (24 * 60 * 60 * 1000));
};
export const money = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
export const firstName = (name = "") => name.split(" ")[0];