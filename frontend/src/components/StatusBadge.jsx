const labels = {
active: "On loan",
overdue: "Overdue",
returned: "Returned",
pending: "In queue",
ready: "Ready to collect",
fulfilled: "Collected",
cancelled: "Cancelled",
expired: "Expired",
paid: "Paid",
unpaid: "Unpaid",
};
export default function StatusBadge({ status }) {
return <span className={`badge badge-${status}`}>{labels[status] || status}</span>;
}
