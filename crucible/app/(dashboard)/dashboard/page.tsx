import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const business = session
    ? await db.business.findUnique({
        where: { userId: session.user.id },
        include: { leads: { orderBy: { createdAt: "desc" }, take: 5 } },
      })
    : null;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {!business ? (
        <div className="border rounded-lg p-8 text-center">
          <p className="text-gray-600 mb-4">You haven&apos;t set up your website yet.</p>
          <a
            href="/onboarding"
            className="inline-block bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800"
          >
            Build my website
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-500">Status</p>
              <p className="font-semibold mt-1">{business.published ? "Published" : "Draft"}</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-500">Total Leads</p>
              <p className="font-semibold mt-1">{business.leads.length}</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-500">Your URL</p>
              <p className="font-semibold mt-1 text-sm truncate">
                /site/{business.slug}
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-semibold mb-3">Recent Leads</h2>
            {business.leads.length === 0 ? (
              <p className="text-gray-500 text-sm">No leads yet.</p>
            ) : (
              <div className="border rounded-lg divide-y">
                {business.leads.map((lead) => (
                  <div key={lead.id} className="p-4 flex justify-between items-start">
                    <div>
                      <p className="font-medium">{lead.name}</p>
                      <p className="text-sm text-gray-500">{lead.email}</p>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-1">{lead.message}</p>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
