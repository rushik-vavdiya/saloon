import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Button from "../Button.jsx";
import ResourceForm from "./ResourceForm.jsx";
import { ConfirmDialog, Empty, FilterSelect, IconButton, Loadable, PageHeader, Panel, SearchInput, Toggle, attempt } from "./ui.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useCatalog } from "../../context/CatalogContext.js";

// Shared list page for services, staff, offers, gallery and reviews.
// columns: table layout. card: grid layout.
const ResourcePage = ({
  title,
  description,
  noun,
  api,
  fields,
  columns,
  card,
  searchKeys,
  filters = [],
  loadExtra = async () => ({}),
  toForm = (item) => item,
  activeLabel = "Visible",
  extraActions,
  nameOf = (item) => item.name || item.title || item.alt,
}) => {
  const { reload: reloadSite } = useCatalog();
  const state = useFetch(async () => {
    const [{ items }, extra] = await Promise.all([api.list(), loadExtra()]);
    return { items, extra };
  });
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const refresh = () => Promise.all([state.reload(), reloadSite()]);

  const toggle = (item, isActive) => attempt(() => api.update(item.id, { isActive }), refresh);

  const actions = (item) => (
    <div className="flex items-center justify-end gap-1">
      {extraActions?.(item)}
      <IconButton label={`Edit ${nameOf(item)}`} icon={Pencil} onClick={() => setEditing(item)} />
      <IconButton label={`Delete ${nameOf(item)}`} icon={Trash2} danger onClick={() => setDeleting(item)} />
    </div>
  );

  const visibility = (item, withLabel) => (
    <div title={activeLabel}>
      <Toggle
        label={withLabel ? activeLabel : undefined}
        ariaLabel={`${activeLabel}: ${nameOf(item)}`}
        checked={item.isActive}
        onChange={(v) => toggle(item, v)}
      />
    </div>
  );

  return (
    <>
      <PageHeader title={title} description={description}>
        <Button onClick={() => setEditing({})} disabled={!state.data}>
          <Plus className="size-4" /> Add {noun}
        </Button>
      </PageHeader>

      <Loadable state={state}>
        {({ items, extra }) => {
          const term = search.trim().toLowerCase();
          const shown = items.filter(
            (item) =>
              (!term || searchKeys.some((k) => String(item[k] || "").toLowerCase().includes(term))) &&
              filters.every((f) => !chosen[f.key] || (f.match ? f.match(item, chosen[f.key]) : item[f.key] === chosen[f.key]))
          );
          const formFields = typeof fields === "function" ? fields(items, extra) : fields;

          return (
            <>
              <div className="mb-4 flex flex-col gap-2 sm:flex-row">
                <SearchInput value={search} onChange={setSearch} placeholder={`Search ${title.toLowerCase()}`} />
                {filters.map((f) => (
                  <FilterSelect
                    key={f.key}
                    label={f.label}
                    value={chosen[f.key] || ""}
                    onChange={(e) => setChosen({ ...chosen, [f.key]: e.target.value })}
                    options={[["", f.label], ...(typeof f.options === "function" ? f.options(items) : f.options)]}
                  />
                ))}
              </div>

              {!shown.length ? (
                <Panel flush>
                  <Empty>{items.length ? "Nothing matches these filters." : `Nothing here yet. Add your first ${noun}.`}</Empty>
                </Panel>
              ) : card ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {shown.map((item) => (
                    <article key={item.id} className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white">
                      <div className={`flex-1 ${item.isActive ? "" : "opacity-55"}`}>{card(item, extra)}</div>
                      <div className="flex items-center justify-between border-t border-stone-100 px-4 py-2">
                        {visibility(item, true)}
                        {actions(item)}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <Panel flush>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-stone-50 text-xs text-stone-500">
                        <tr>
                          {columns.map((c) => (
                            <th key={c.label} className="px-4 py-3 font-medium whitespace-nowrap">
                              {c.label}
                            </th>
                          ))}
                          <th className="px-4 py-3 font-medium">{activeLabel}</th>
                          <th className="px-4 py-3" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {shown.map((item) => (
                          <tr key={item.id} className="hover:bg-stone-50/60">
                            {columns.map((c) => (
                              <td key={c.label} className="px-4 py-3 text-stone-700">
                                {c.render(item, extra)}
                              </td>
                            ))}
                            <td className="px-4 py-3">{visibility(item, false)}</td>
                            <td className="px-4 py-3">{actions(item)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              )}

              {editing && (
                <ResourceForm
                  title={editing.id ? `Edit ${noun}` : `Add ${noun}`}
                  fields={formFields}
                  item={toForm(editing, extra)}
                  onClose={() => setEditing(null)}
                  onSave={async (body) => {
                    const res = editing.id ? await api.update(editing.id, body) : await api.create(body);
                    refresh();
                    return res;
                  }}
                />
              )}
            </>
          );
        }}
      </Loadable>

      {deleting && (
        <ConfirmDialog
          title={`Delete ${noun}?`}
          text={`“${nameOf(deleting)}” will be removed permanently.`}
          onClose={() => setDeleting(null)}
          onConfirm={() => attempt(() => api.remove(deleting.id), refresh)}
        />
      )}
    </>
  );
};

export const uniqueOptions = (items, key) => [...new Set(items.map((i) => i[key]))].sort().map((v) => [v, v]);

export const Thumb = ({ src }) =>
  src ? <img src={src} alt="" className="size-11 shrink-0 rounded-md object-cover" /> : <span className="block size-11 shrink-0 rounded-md bg-stone-200" />;

export default ResourcePage;
