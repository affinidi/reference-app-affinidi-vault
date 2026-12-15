// The test sets globalThis.testSession to the session the route should see.
export const getServerSession = async () => globalThis.testSession ?? null
export default {}
