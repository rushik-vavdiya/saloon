import { useState } from "react";
import { Mail, Phone, Trash2 } from "lucide-react";
import { enquiriesApi } from "../../api/admin.api.js";
import Button from "../../components/Button.jsx";
import { Badge, ConfirmDialog, Empty, IconButton, Loadable, PageHeader, Panel, Tabs, attempt } from "../../components/admin/ui.jsx";
import useFetch from "../../hooks/useFetch.js";

const STATUS = { new: ["New", "amber"], read: ["Read", "blue"], resolved: ["Resolved", "green"] };

const AdminEnquiries = () => {
  const state = useFetch(enquiriesApi.list);
  const [tab, setTab] = useState("all");
  const [deleting, setDeleting] = useState(null);
  const setStatus = (id, status) => attempt(() => enquiriesApi.update(id, { status }), state.reload);

  return (
    <>
      <PageHeader title="Enquiries" description="Messages sent from the contact page." />
      <Tabs tabs={[["all", "All"], ["new", "New"], ["read", "Read"], ["resolved", "Resolved"]]} value={tab} onChange={setTab} />
      <Loadable state={state}>
        {({ items }) => {
          const shown = items.filter((e) => tab === "all" || e.status === tab);
          if (!shown.length) {
            return (
              <Panel flush>
                <Empty>No enquiries here.</Empty>
              </Panel>
            );
          }
          return (
            <div className="space-y-3">
              {shown.map((e) => (
                <Panel key={e.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-medium">{e.name}</h2>
                        <Badge tone={STATUS[e.status][1]}>{STATUS[e.status][0]}</Badge>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-4 text-sm text-stone-500">
                        <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1.5 hover:text-stone-900">
                          <Mail className="size-3.5" /> {e.email}
                        </a>
                        {e.phone && (
                          <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1.5 hover:text-stone-900">
                            <Phone className="size-3.5" /> {e.phone}
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-stone-500">{new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                  <p className="mt-4 text-sm leading-6 break-words whitespace-pre-line text-stone-700">{e.message}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {e.status === "new" && (
                      <Button size="sm" variant="secondary" onClick={() => setStatus(e.id, "read")}>
                        Mark as read
                      </Button>
                    )}
                    {e.status !== "resolved" ? (
                      <Button size="sm" onClick={() => setStatus(e.id, "resolved")}>
                        Mark resolved
                      </Button>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => setStatus(e.id, "read")}>
                        Reopen
                      </Button>
                    )}
                    <div className="ml-auto">
                      <IconButton label="Delete enquiry" icon={Trash2} danger onClick={() => setDeleting(e)} />
                    </div>
                  </div>
                </Panel>
              ))}
            </div>
          );
        }}
      </Loadable>
      {deleting && (
        <ConfirmDialog
          title="Delete enquiry?"
          text={`The message from ${deleting.name} will be removed permanently.`}
          onClose={() => setDeleting(null)}
          onConfirm={() => attempt(() => enquiriesApi.remove(deleting.id), state.reload)}
        />
      )}
    </>
  );
};

export default AdminEnquiries;
