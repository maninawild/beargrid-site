// The archive has no application intake. Never acknowledge or collect a CV here.
export function POST() {
  return Response.json({ message: "Applications are closed. Please use the contact page for enquiries." }, { status: 410 });
}
