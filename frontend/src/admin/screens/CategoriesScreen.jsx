import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutGrid,
  Plus,
  Search,
  Edit3,
  Trash2,
  Check,
  X,
  Eye,
  EyeOff,
  RefreshCw,
  Tag,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { apiUrl, categoryImageSrc } from '../../config/api';
import { useAdminStore } from '../store/adminStore';
import TilePhotoInput from '../components/TilePhotoInput';
import { getRealAuthToken } from '../../context/RealAuthContext';
import { useLanguage } from '../../context/LanguageContext';

const CategoriesScreen = ({ showToast }) => {
  const { refreshDocuments } = useAdminStore();
  const { tx } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Create form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBadge, setNewBadge] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newSection, setNewSection] = useState('life-stage');
  const [newImage, setNewImage] = useState('');

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBadge, setEditBadge] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editSection, setEditSection] = useState('library');
  const [editImage, setEditImage] = useState('');

  const getAuthHeaders = () => {
    const token = getRealAuthToken() || sessionStorage.getItem('globalhealth_auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  };

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/categories?all=1'));
      const data = await res.json();
      if (data?.success && Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
    } catch {
      showToast?.('Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // False until the backend's tile migration (migrate_category_tiles.js) has been applied
  const tilesReady = categories.some((c) => c.section);

  // Landing page tiles first, each list in its display order
  const sortedCategories = useMemo(
    () =>
      [...categories].sort(
        (a, b) =>
          (b.section === 'life-stage') - (a.section === 'life-stage') || (a.sortOrder || 0) - (b.sortOrder || 0)
      ),
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sortedCategories;
    return sortedCategories.filter((c) => {
      const title = (c.title || '').toLowerCase();
      const badge = (c.badge || '').toLowerCase();
      const desc = (c.desc || '').toLowerCase();
      return title.includes(q) || badge.includes(q) || desc.includes(q);
    });
  }, [sortedCategories, searchQuery]);

  const patchCategory = async (id, body) => {
    const res = await fetch(apiUrl(`/api/categories/${encodeURIComponent(id)}`), {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || data?.message || 'Failed to update category');
    }
    return data.category;
  };

  // The tile above/below in the same list, or undefined at the ends
  const neighbourOf = (cat, step) => {
    const list = sortedCategories.filter((c) => c.section === cat.section);
    return list[list.findIndex((c) => c.id === cat.id) + step];
  };

  const handleMove = async (cat, step) => {
    const other = neighbourOf(cat, step);
    if (!other) return;
    setSubmitting(true);
    try {
      await patchCategory(cat.id, { sortOrder: other.sortOrder });
      await patchCategory(other.id, { sortOrder: cat.sortOrder });
    } catch (err) {
      showToast?.(err.message || 'Could not change the order', 'error');
    } finally {
      await fetchCategories();
      setSubmitting(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast?.('Category title is required', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const tagsArray = newTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await fetch(apiUrl('/api/categories'), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: newTitle.trim(),
          badge: newBadge.trim() || 'Clinical Module',
          desc: newDesc.trim() || 'Clinical health guidance module.',
          tags: tagsArray,
          ...(tilesReady ? { section: newSection } : {}),
          ...(tilesReady && newSection === 'life-stage' && newImage ? { imageData: newImage } : {})
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || data?.message || 'Failed to add category');
      }
      setCategories((prev) => [...prev, data.category]);
      setNewTitle('');
      setNewBadge('');
      setNewDesc('');
      setNewTags('');
      setNewImage('');
      setShowCreateForm(false);
      showToast?.(`Category "${data.category.title}" added`, 'success');
    } catch (err) {
      showToast?.(err.message || 'Could not add category', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditTitle(cat.title || '');
    setEditBadge(cat.badge || '');
    setEditDesc(cat.desc || '');
    setEditTags(Array.isArray(cat.tags) ? cat.tags.join(', ') : '');
    setEditSection(cat.section || 'library');
    setEditImage('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditBadge('');
    setEditDesc('');
    setEditTags('');
  };

  const handleSaveEdit = async (id) => {
    if (!editTitle.trim()) {
      showToast?.('Category title is required', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const tagsArray = editTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const updated = await patchCategory(id, {
        title: editTitle.trim(),
        badge: editBadge.trim() || 'Clinical Module',
        desc: editDesc.trim(),
        tags: tagsArray,
        ...(tilesReady ? { section: editSection } : {}),
        ...(tilesReady && editImage ? { imageData: editImage } : {})
      });
      const renamed = updated.title !== categories.find((c) => c.id === id)?.title;
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      cancelEdit();
      // The backend moves the category's documents to its new title
      if (renamed) refreshDocuments();
      showToast?.(`Category "${updated.title}" updated`, 'success');
    } catch (err) {
      showToast?.(err.message || 'Could not update category', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (cat) => {
    const nextActive = !(cat.isActive !== false);
    try {
      const updated = await patchCategory(cat.id, { isActive: nextActive });
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? updated : c)));
      showToast?.(
        nextActive
          ? `"${cat.title}" is now visible on Landing Page & User Portal`
          : `"${cat.title}" is now hidden from Landing Page & User Portal`,
        'success'
      );
    } catch (err) {
      showToast?.(err.message || 'Could not update visibility', 'error');
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.title}"? It will be removed from the website, and documents filed under it will need a new category.`)) {
      return;
    }
    try {
      const res = await fetch(apiUrl(`/api/categories/${encodeURIComponent(cat.id)}`), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || data?.message || 'Failed to delete category');
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      showToast?.(`Category "${cat.title}" deleted`, 'success');
    } catch (err) {
      showToast?.(err.message || 'Could not delete category', 'error');
    }
  };

  const activeCount = categories.filter((c) => c.isActive !== false).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#0B132B] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center shrink-0">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tx('Categories Management')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {tx('Add, edit, hide, or delete health categories. Landing page tiles appear under "Your Health at Every Stage of Life".')}
            </p>
            {!loading && categories.length > 0 && !tilesReady && (
              <p role="status" className="text-xs font-semibold text-amber-700 dark:text-amber-400 mt-1">
                Landing page tiles cannot be managed yet: the database update (migrate_category_tiles.js) has not been applied.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchCategories}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {tx('Refresh')}
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {showCreateForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showCreateForm ? tx('Cancel') : tx('Add Category')}
          </button>
        </div>
      </div>

      {/* Add Category Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-[#0B132B] rounded-2xl border border-[#059669]/30 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {tx('New Clinical Category')}
            </h3>
            <span className="text-[11px] font-medium text-[#059669] bg-[#059669]/10 px-2.5 py-0.5 rounded-full">
              {tx('Auto-syncs to UI')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {tx('Category Title *')}
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. My Dental Care"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {tx('Badge / Short Label')}
              </label>
              <input
                type="text"
                value={newBadge}
                onChange={(e) => setNewBadge(e.target.value)}
                placeholder="e.g. Oral Health & Hygiene"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Brief clinical scope shown on cards and chat header..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Sample Prompts / Tags (comma-separated)
            </label>
            <input
              type="text"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              placeholder="e.g. Toothache relief, Gum bleeding, Cavity prevention"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
            />
          </div>

          {tilesReady && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Where to show</span>
                <select
                  value={newSection}
                  onChange={(e) => setNewSection(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
                >
                  <option value="life-stage">Landing page tile (with photo)</option>
                  <option value="library">User portal list only</option>
                </select>
              </label>
              {newSection === 'life-stage' && <TilePhotoInput src={newImage} onChange={setNewImage} />}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-sm disabled:opacity-60 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              {submitting ? 'Saving...' : 'Create Category'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Stats Bar */}
      <div className="bg-white dark:bg-[#0B132B] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tx('Search categories by name, badge, or description...')}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
          />
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {tx('Total:')} <strong className="text-slate-800 dark:text-white">{categories.length}</strong>
          </span>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span>
            {tx('Visible:')} <strong className="text-[#059669]">{activeCount}</strong>
          </span>
        </div>
      </div>

      {/* Categories List */}
      <div className="bg-white dark:bg-[#0B132B] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            {tx('Loading categories...')}
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            {tx('No categories found. Click "Add Category" to create one.')}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredCategories.map((cat) => {
              const isEditing = editingId === cat.id;
              const isVisible = cat.isActive !== false;

              return (
                <div key={cat.id} className="p-4 sm:p-5 hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition-colors">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Category Title"
                          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
                        />
                        <input
                          type="text"
                          value={editBadge}
                          onChange={(e) => setEditBadge(e.target.value)}
                          placeholder="Badge"
                          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
                      />
                      <input
                        type="text"
                        value={editTags}
                        onChange={(e) => setEditTags(e.target.value)}
                        placeholder="Tags (comma-separated)"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
                      />
                      {tilesReady && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Where to show</span>
                <select
                  value={editSection}
                  onChange={(e) => setEditSection(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#059669]"
                >
                  <option value="life-stage">Landing page tile (with photo)</option>
                  <option value="library">User portal list only</option>
                </select>
              </label>
              {editSection === 'life-stage' && <TilePhotoInput src={editImage || categoryImageSrc(cat.imageUrl)} onChange={setEditImage} />}
            </div>
          )}

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(cat.id)}
                          disabled={submitting}
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {tx('Save')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {cat.imageUrl && (
                        <img
                          src={categoryImageSrc(cat.imageUrl)}
                          alt=""
                          loading="lazy"
                          className="w-[84px] h-14 rounded-lg object-cover object-top shrink-0"
                        />
                      )}
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isVisible ? 'bg-[#059669]' : 'bg-slate-300 dark:bg-slate-600'
                            }`}
                          />
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {cat.title}
                          </h4>
                          {cat.badge && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#059669]/10 text-[#059669]">
                              {tx(cat.badge)}
                            </span>
                          )}
                          {cat.section === 'life-stage' && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300">
                              {tx('Landing page tile')}
                            </span>
                          )}
                          {!isVisible && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                              {tx('Hidden')}
                            </span>
                          )}
                        </div>
                        {cat.desc && (
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                            {cat.desc}
                          </p>
                        )}
                        {Array.isArray(cat.tags) && cat.tags.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <Tag className="w-3 h-3 text-slate-400" />
                            {cat.tags.slice(0, 4).map((tag, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {cat.section === 'life-stage' && !searchQuery.trim() &&
                          [
                            { step: -1, label: 'Move up', MoveIcon: ArrowUp },
                            { step: 1, label: 'Move down', MoveIcon: ArrowDown }
                          ].map(({ step, label, MoveIcon }) => (
                            <button
                              key={label}
                              type="button"
                              onClick={() => handleMove(cat, step)}
                              disabled={submitting || !neighbourOf(cat, step)}
                              title={label}
                              aria-label={`${label}: ${cat.title}`}
                              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-default"
                            >
                              <MoveIcon className="w-4 h-4" />
                            </button>
                          ))}
                        <button
                          type="button"
                          onClick={() => handleToggleActive(cat)}
                          title={isVisible ? 'Hide from Landing Page & User Portal' : 'Show on Landing Page & User Portal'}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          {isVisible ? <Eye className="w-4 h-4 text-[#059669]" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          title="Edit Category"
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          title="Delete Category"
                          className="p-2 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesScreen;
