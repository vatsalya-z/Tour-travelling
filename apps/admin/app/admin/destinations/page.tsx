"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  MapPin,
  Plus,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { getAdminBearerToken } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { formatDate } from "@/lib/utils";
import { Destination } from "@/types/destination";
import DestinationFormModal from "@/components/admin/destinations/DestinationFormModal";

const WEB_APP_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export default function DestinationsAdminPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingDestination, setEditingDestination] = useState<Destination | null>(
    null
  );

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [destinationToDelete, setDestinationToDelete] =
    useState<Destination | null>(null);

  const isConfigured = isSupabaseConfigured();

  const fetchDestinations = useCallback(async () => {
    setLoading(true);
    if (!isConfigured) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/destinations", { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setDestinations(json.data as Destination[]);
      }
    } catch (err) {
      console.warn("Failed to fetch destinations:", err);
    } finally {
      setLoading(false);
    }
  }, [isConfigured]);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  const openCreateModal = () => {
    setIsEdit(false);
    setEditingDestination(null);
    setModalOpen(true);
  };

  const openEditModal = (dest: Destination) => {
    setIsEdit(true);
    setEditingDestination(dest);
    setModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!destinationToDelete || !isConfigured) return;
    try {
      const adminToken = await getAdminBearerToken();
      const headers: Record<string, string> = {};
      if (adminToken) headers["Authorization"] = `Bearer ${adminToken}`;

      const res = await fetch(`/api/destinations/${destinationToDelete.id}`, {
        method: "DELETE",
        headers,
      });
      const json = await res.json();

      if (res.ok && json.success) {
        setDestinations((prev) =>
          prev.filter((d) => d.id !== destinationToDelete.id)
        );
        setDeleteModalOpen(false);
        setDestinationToDelete(null);
      } else {
        alert(`Delete error: ${json.error || json.message || "Failed to delete"}`);
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Error deleting destination");
    }
  };

  const filtered = destinations.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.state.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="admin-page-title text-[#082B50] font-display">
            Destinations Management
          </h1>
          <p className="admin-body text-[#64748B] mt-0.5">
            Manage Indian states, regions, attractions, FAQs, nearby spots, and destination landing pages.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchDestinations}
            className="p-2 rounded-lg bg-white border border-[#E5EAF1] text-[#64748B] hover:text-[#082B50] hover:bg-[#F5F8FC] transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={openCreateModal}
            className="admin-btn-text inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F04B16] hover:bg-[#d94012] text-white rounded-lg shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Destination</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-[#E5EAF1] shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search destination or state..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#082B50]/20 focus:border-[#082B50] text-[#172B4D]"
          />
        </div>
        <span className="text-xs font-medium text-[#64748B]">
          Showing {filtered.length} destinations
        </span>
      </div>

      {/* Destinations Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 bg-white rounded-xl border border-[#E5EAF1] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5EAF1] p-12 text-center">
          <MapPin className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#172B4D] font-display">
            No destinations found
          </h3>
          <p className="text-xs text-[#64748B] mt-1 mb-4">
            Add your first destination region to link tour packages and generate destination landing pages.
          </p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#082B50] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Destination
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((dest) => (
            <div
              key={dest.id}
              className="bg-white rounded-xl border border-[#E5EAF1] shadow-xs overflow-hidden hover:shadow-md transition-all group flex flex-col justify-between"
            >
              {/* Image */}
              <div className="relative h-40 bg-slate-100 overflow-hidden">
                <img
                  src={dest.cover_image || "/images/destinations/kashmir.jpg"}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      dest.status === "published"
                        ? "bg-[#16A36A] text-white"
                        : "bg-[#64748B] text-white"
                    }`}
                  >
                    {dest.status}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-base font-bold font-display leading-tight">
                    {dest.name}
                  </h3>
                  <p className="text-[11px] text-slate-200 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#F04B16]" /> {dest.state}
                  </p>
                </div>
              </div>

              {/* Info & Actions */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                    {dest.short_description ||
                      dest.description ||
                      "Explore domestic holiday tours, sightseeing spots, and curated packages in this region."}
                  </p>

                  {Array.isArray(dest.attractions) && dest.attractions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {dest.attractions.slice(0, 3).map((attr, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 bg-[#EAF6FC] text-[#082B50] rounded text-[10px] font-medium border border-[#DCEAF3]"
                        >
                          {typeof attr === "string" ? attr : attr.name}
                        </span>
                      ))}
                      {dest.attractions.length > 3 && (
                        <span className="text-[10px] text-[#64748B]">
                          +{dest.attractions.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 mt-3 border-t border-[#E5EAF1] flex items-center justify-between text-xs">
                  <span className="text-[10px] text-[#94A3B8]">
                    {formatDate(dest.updated_at)}
                  </span>
                  <div className="flex items-center gap-1">
                    {dest.status === "published" && (
                      <a
                        href={`${WEB_APP_URL}/destinations/${dest.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded text-[#64748B] hover:text-[#082B50] hover:bg-[#F5F8FC] transition-colors"
                        title="View Destination Page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => openEditModal(dest)}
                      className="p-1 rounded text-[#64748B] hover:text-[#082B50] hover:bg-[#F5F8FC] transition-colors cursor-pointer"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setDestinationToDelete(dest);
                        setDeleteModalOpen(true);
                      }}
                      className="p-1 rounded text-[#DC4444] hover:bg-[#FEECEC] transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 8-Tab Add / Edit Destination Modal */}
      <DestinationFormModal
        isOpen={modalOpen}
        isEdit={isEdit}
        initialDestination={editingDestination}
        allDestinations={destinations}
        isConfigured={isConfigured}
        onClose={() => setModalOpen(false)}
        onSaved={async (saved) => {
          setDestinations((prev) =>
            isEdit
              ? prev.map((d) => (d.id === saved.id ? saved : d))
              : [...prev, saved]
          );
          await fetchDestinations();
        }}
      />

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && destinationToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#082B50]/40 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 shadow-2xl border border-[#E5EAF1] text-center">
            <div className="w-10 h-10 rounded-full bg-[#FEECEC] text-[#DC4444] flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#172B4D] mb-1 font-display">
              Delete Destination?
            </h3>
            <p className="text-xs text-[#64748B] mb-5">
              Are you sure you want to remove &ldquo;{destinationToDelete.name}&rdquo;?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="flex-1 py-2 text-xs font-semibold border border-[#E5EAF1] rounded-lg text-[#64748B] hover:bg-[#F5F8FC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2 text-xs font-semibold bg-[#DC4444] hover:bg-[#b93232] text-white rounded-lg shadow-xs cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
