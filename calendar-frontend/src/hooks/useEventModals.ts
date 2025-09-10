import { useState, useCallback } from "react";
import { Event } from "../types";

interface EventFormData {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
}

export const useEventModals = () => {
  // Create event modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [formData, setFormData] = useState<EventFormData>({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
  });

  // Event details modal state
  const [showEventDetailsModal, setShowEventDetailsModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  // Edit event modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editFormData, setEditFormData] = useState<EventFormData>({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
  });

  // Create event functions
  const openCreateModal = useCallback(() => {
    // Don't reset form data here - let the caller set it via updateFormData
    setShowCreateModal(true);
  }, []);

  const openCreateModalWithDefaultDate = useCallback(() => {
    const now = new Date();
    const startDate = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 2 hours from now

    setFormData({
      title: "",
      description: "",
      startDate: startDate.toISOString().slice(0, 16), // YYYY-MM-DDTHH:MM format
      endDate: endDate.toISOString().slice(0, 16),
    });
    setShowCreateModal(true);
  }, []);

  const closeCreateModal = useCallback(() => {
    setShowCreateModal(false);
    setFormData({
      title: "",
      description: "",
      startDate: "",
      endDate: "",
    });
  }, []);

  const updateFormData = useCallback((field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  // Event details functions
  const openEventDetails = useCallback((event: Event) => {
    setSelectedEvent(event);
    setShowEventDetailsModal(true);
  }, []);

  const closeEventDetails = useCallback(() => {
    setShowEventDetailsModal(false);
    setSelectedEvent(null);
  }, []);

  const openEditModal = useCallback((event: Event) => {
    setSelectedEvent(event);
    setEditFormData({
      title: event.title,
      description: event.description || "",
      startDate: new Date(event.startDate).toISOString().slice(0, 16),
      endDate: new Date(event.endDate).toISOString().slice(0, 16),
    });
    setShowEditModal(true);
    setShowEventDetailsModal(false);
  }, []);

  const closeEditModal = useCallback(() => {
    setShowEditModal(false);
    setSelectedEvent(null);
    setEditFormData({
      title: "",
      description: "",
      startDate: "",
      endDate: "",
    });
  }, []);

  const updateEditFormData = useCallback((field: string, value: string) => {
    setEditFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  return {
    // Create modal
    showCreateModal,
    createLoading,
    setCreateLoading,
    formData,
    openCreateModal,
    openCreateModalWithDefaultDate,
    closeCreateModal,
    updateFormData,

    // Details modal
    showEventDetailsModal,
    selectedEvent,
    openEventDetails,
    closeEventDetails,

    // Edit modal
    showEditModal,
    editLoading,
    setEditLoading,
    editFormData,
    openEditModal,
    closeEditModal,
    updateEditFormData,
  };
};
