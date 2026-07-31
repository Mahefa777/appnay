import { useState, useEffect, useCallback, useMemo } from 'react';
import apiService from '../services/apiService.js';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Modal, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { ExportButton } from '../components/ExportButton.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight, Building2, Percent, Shield } from 'lucide-react';

const initialForm = {
  name: '', contact_email: '', contact_phone: '', address: '',
  coverage_percentage: 80, is_active: true,
};

export default function InsurancesPage() {
  const [insurances, setInsurances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [modalMode, setModalMode] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [stats, setStats] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const fetchInsurances = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (debouncedSearch) params.search = debouncedSearch;
      const res = await apiService.getInsurances(params);
      if (res.success) {
        const paginated = res.data?.data ? res.data : (Array.isArray(res.data) ? { data: res.data } : res.data);
        const data = paginated.data || [];
        setInsurances(data);
        setTotalPages(paginated.last_page || 1);
        setTotal(paginated.total || data.length);
        const allData = res.data?.data || [];
        const fullTotal = allData.length;
        const active = allData.filter((i) => i.is_active).length;
        const avgCoverage = fullTotal > 0 ? allData.reduce((s, i) => s + parseFloat(i.coverage_percentage || 0), 0) / fullTotal : 0;
        setStats({ total: fullTotal, active, inactive: fullTotal - active, avg_coverage: Math.round(avgCoverage) });
      }
    } catch {} finally { setLoading(false); }
  }, [debouncedSearch, page]);

  useEffect(() => { fetchInsurances(); }, [fetchInsurances]);

  // Reset page when search changes
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  const openCreate = () => {
    setSelected(null); setForm(initialForm); setFormErrors({}); setModalMode('create');
  };

  const openEdit = (item) => {
    setSelected(item);
    setForm({
      name: item.name, contact_email: item.contact_email || '', contact_phone: item.contact_phone || '',
      address: item.address || '', coverage_percentage: item.coverage_percentage, is_active: item.is_active,
    });
    setFormErrors({});
    setModalMode('edit');
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) setFormErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name?.trim()) newErrors.name = 'Le nom est obligatoire';
    if (form.coverage_percentage === '' || form.coverage_percentage === null || form.coverage_percentage === undefined) newErrors.coverage_percentage = 'La couverture est obligatoire';
    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    setFormErrors({});
    setSubmitting(true);
    try {
      let res;
      if (modalMode === 'create') {
        res = await apiService.createInsurance(form);
        if (res.success) { toast.success('Assurance créée'); closeModal(); fetchInsurances(); }
        else toast.error(res.message || 'Erreur');
      } else {
        res = await apiService.updateInsurance(selected.id, form);
        if (res.success) { toast.success('Assurance mise à jour'); closeModal(); fetchInsurances(); }
        else toast.error(res.message || 'Erreur');
      }
    } catch { toast.error('Erreur'); } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try {
      const res = await apiService.deleteInsurance(id);
      if (res.success || res.status === 204) {
        toast.success('Assurance supprimée');
        setConfirmDelete(null);
        fetchInsurances();
      } else toast.error(res.message || 'Erreur');
    } catch { toast.error('Erreur de suppression'); }
  };

  const closeModal = () => { setModalMode(null); setSelected(null); setForm(initialForm); setFormErrors({}); };

  const exportData = useMemo(() => insurances.map(i => ({
    Nom: i.name,
    Email: i.contact_email || '',
    Téléphone: i.contact_phone || '',
    Adresse: i.address || '',
    Couverture: `${i.coverage_percentage}%`,
    Statut: i.is_active ? 'Active' : 'Inactive',
  })), [insurances]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assurances</h1>
          <p className="text-sm text-gray-500 mt-1">Gestion des compagnies d'assurance</p>
        </div>
        <div className="flex gap-2">
          <ExportButton data={exportData} fileName="assurances" title="Assurances" variant="outline" size="sm" />
          <Button onClick={openCreate} className="bg-teal-600 hover:bg-teal-700 text-white">
            <Plus className="h-4 w-4 mr-2" /> Nouvelle assurance
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100"><Building2 className="h-5 w-5 text-blue-700" /></div>
            <div><p className="text-xs text-gray-500">Total</p><p className="text-lg font-bold">{stats?.total || 0}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100"><Shield className="h-5 w-5 text-green-700" /></div>
            <div><p className="text-xs text-gray-500">Actives</p><p className="text-lg font-bold">{stats?.active || 0}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100"><Percent className="h-5 w-5 text-purple-700" /></div>
            <div><p className="text-xs text-gray-500">Couverture moy.</p><p className="text-lg font-bold">{stats?.avg_coverage || 0}%</p></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
              <p className="text-xs text-gray-500">{total} assurance(s)</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                  className="p-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs text-gray-700 font-medium">{page}/{totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages}
                  className="p-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nom</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Téléphone</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Couverture</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Statut</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-12">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-teal-600 mx-auto" />
                  </td></tr>
                ) : insurances.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-500">Aucune assurance</td></tr>
                ) : (
                  insurances.map((item) => (
                    <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{item.name}</td>
                      <td className="px-4 py-3 text-gray-700">{item.contact_email || '—'}</td>
                      <td className="px-4 py-3 text-gray-700">{item.contact_phone || '—'}</td>
                      <td className="px-4 py-3 text-center">{item.coverage_percentage}%</td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant={item.is_active ? 'success' : 'default'}>{item.is_active ? 'Active' : 'Inactive'}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(item)} className="p-2 rounded-md text-gray-500 hover:text-teal-600 hover:bg-teal-50" title="Modifier">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => setConfirmDelete(item)} className="p-2 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50" title="Supprimer">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modal */}
      <Modal isOpen={modalMode === 'create' || modalMode === 'edit'} onClose={closeModal}
        title={modalMode === 'create' ? 'Nouvelle assurance' : 'Modifier l\'assurance'} size="lg">
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Nom <span className="text-red-500">*</span></Label>
                <Input value={form.name} onChange={(e) => handleChange('name', e.target.value)} className={formErrors.name ? 'border-red-500' : ''} />
                {formErrors.name && <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>}
              </div>
              <div><Label>Email</Label><Input type="email" value={form.contact_email} onChange={(e) => handleChange('contact_email', e.target.value)} /></div>
              <div><Label>Téléphone</Label><Input value={form.contact_phone} onChange={(e) => handleChange('contact_phone', e.target.value)} /></div>
              <div className="col-span-2"><Label>Adresse</Label><Input value={form.address} onChange={(e) => handleChange('address', e.target.value)} /></div>
              <div>
                <Label>Couverture (%) <span className="text-red-500">*</span></Label>
                <Input type="number" min="0" max="100" value={form.coverage_percentage} onChange={(e) => handleChange('coverage_percentage', e.target.value)} className={formErrors.coverage_percentage ? 'border-red-500' : ''} />
                {formErrors.coverage_percentage && <p className="text-red-500 text-sm mt-1">{formErrors.coverage_percentage}</p>}
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={(e) => handleChange('is_active', e.target.checked)} className="rounded border-gray-300 text-teal-600 focus:ring-teal-500" />
                  <span className="text-sm text-gray-700">Active</span>
                </label>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={closeModal}>Annuler</Button>
              <Button type="submit" loading={submitting} className="bg-teal-600 hover:bg-teal-700 text-white">
                {modalMode === 'create' ? 'Créer' : 'Enregistrer'}
              </Button>
            </div>
          </ModalFooter>
        </form>
      </Modal>

      <ConfirmModal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)}
        onConfirm={() => handleDelete(confirmDelete.id)}
        title="Supprimer l'assurance"
        message={`Supprimer ${confirmDelete?.name} ? Cette action est réversible.`}
        confirmText="Supprimer"
      />
    </div>
  );
}
