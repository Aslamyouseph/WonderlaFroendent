"use client";

import { useState, useEffect, useContext, useCallback } from "react";
//import { toast } from "sonner";
import { APIURL } from "../../../config/config";
import axios from "axios";
import { UserContext } from "../../context/UserContext";
import { canEditPage, canDeletePage } from "@/app/utils/permissionUtils";
import { toast } from "react-hot-toast";
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTimes } from "react-icons/fa";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

const locationType = [
  { id: 1, name: "Main Store" },
  { id: 2, name: "Sub Store" },
];

const initialFormState = {
  Code: "",
  locationType: "",
  locationName: "",
  isActive: true,
};

// Move Modal component outside to prevent recreation
const Modal = ({ open, onClose, children }) =>
  !open ? null : (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative animate-fade-in">
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
          onClick={onClose}
          type="button"
        >
          <FaTimes size={20} />
        </button>
        {children}
      </div>
    </div>
  );

export default function Location({ selectedBranch, branches = [] }) {
  const { user } = useContext(UserContext);
  const [users, setUsers] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewEntry, setViewEntry] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [locationToDelete, setLocationToDelete] = useState(null);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const getUserFromLocalStorage = useCallback(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      return user || {};
    } catch {
      return {};
    }
  }, []);

  const fetchLocations = useCallback(async () => {
    setLoading(true)
    const userFromStorage = getUserFromLocalStorage();
    const branchId = user?.BranchID || userFromStorage?.BranchID;
    try {
      const res = await axios.get(`${APIURL}/GetAllLocation`, {
        params: { BranchID: branchId },
      });
      let locationsData = [];
      if (Array.isArray(res.data) && res.data.length > 0) {
        if (res.data[0]?.data && Array.isArray(res.data[0].data)) {
          locationsData = res.data[0].data;
        } else {
          locationsData = res.data;
        }
      } else if (res.data?.data && Array.isArray(res.data.data)) {
        locationsData = res.data.data;
      } else if (Array.isArray(res.data)) {
        locationsData = res.data;
      } else {
        locationsData = [];
      }
      let filteredByBranch = locationsData;
      if (branchId) {
        filteredByBranch = locationsData.filter((l) => l.BranchID == branchId);
      }
      setUsers(filteredByBranch);
    } catch (error) {
      toast.error("Failed to fetch locations.");
      setUsers([]);
    } finally {
      setLoading(false)
    }
  }, [user?.BranchID, getUserFromLocalStorage]);

  useEffect(() => {
    const userFromStorage = getUserFromLocalStorage();
    const branchId = user?.BranchID || userFromStorage?.BranchID;
    if (branchId) {
      fetchLocations();
    }
  }, [user?.BranchID, fetchLocations, getUserFromLocalStorage]);

  const handleOpenDialog = useCallback(() => {
    setOpenDialog(true);
    setEditMode(false);
    setFormData(initialFormState);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setOpenDialog(false);
    setFormData(initialFormState);
    setEditMode(false);
    setSelectedUser(null);
  }, []);

  // Edit function with no validation restrictions
  const handleEdit = useCallback((user) => {
    setSelectedUser(user);
    setFormData({
      ID: user.ID || "",
      Code: user.Code || "",
      locationType: user.Type === 1 ? "Main Store" : "Sub Store",
      locationName: user.LocationName || "",
      isActive: user.Status === 0,
    });
    setEditMode(true);
    setOpenDialog(true);
  }, []);

  const handleDelete = useCallback(async (user) => {
    // Check if location is inactive
    if (user.Status !== 0) {
      setErrorMessage(
        `You cannot delete inactive location ${user.LocationName}`
      );
      setErrorModalOpen(true);
      return;
    }

    setLocationToDelete(user);
    setDeleteModalOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    try {
      setLoading(true);
      const payload = { LocationID: locationToDelete.ID };
      await axios.post(`${APIURL}/DeleteLocation`, payload);
      toast.success("Location deleted successfully!");
      fetchLocations();
      setDeleteModalOpen(false);
      setLocationToDelete(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  }, [locationToDelete, fetchLocations]);

  const cancelDelete = useCallback(() => {
    setDeleteModalOpen(false);
    setLocationToDelete(null);
  }, []);

  const closeErrorModal = useCallback(() => {
    setErrorModalOpen(false);
    setErrorMessage("");
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const userFromStorage = getUserFromLocalStorage();
      const contextUser = user || userFromStorage;
      const userBranchID = contextUser?.BranchID || 0;
      const payload = {
        ID: editMode && selectedUser?.ID ? selectedUser.ID : 0,
        BranchID: userBranchID,
        BranchName: contextUser?.BranchName || "",
        Type: formData.locationType === "Main Store" ? 1 : 2,
        LocationName: formData.locationName,
        Status: formData.isActive ? 0 : 2,
        UserID: contextUser?.ID || contextUser?.UserID || 0,
        UserName: contextUser?.UserName || contextUser?.username || "admin",
      };
      try {
        setLoading(true);
        await axios.post(`${APIURL}/InsertLocation`, payload, {
          headers: { "Content-Type": "application/json" },
        });
        toast.success(
          editMode
            ? "Location updated successfully!"
            : "Location created successfully!"
        );
        fetchLocations();
        handleCloseDialog();
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to save location");
      } finally {
        setLoading(false);
      }
    },
    [
      editMode,
      selectedUser,
      formData,
      user,
      getUserFromLocalStorage,
      fetchLocations,
      handleCloseDialog,
    ]
  );

  // Fixed input change handlers
  const handleLocationTypeChange = useCallback((e) => {
    setFormData((prev) => ({ ...prev, locationType: e.target.value }));
  }, []);

  const handleLocationNameChange = useCallback((e) => {
    setFormData((prev) => ({ ...prev, locationName: e.target.value }));
  }, []);

  const handleIsActiveChange = useCallback((e) => {
    setFormData((prev) => ({ ...prev, isActive: e.target.checked }));
  }, []);

  const handleFilterChange = useCallback((e) => {
    setFilterText(e.target.value);
  }, []);

  const filteredUsers = Array.isArray(users)
    ? users.filter((user) => {
        const searchText = filterText.toLowerCase();
        return (
          user.LocationName?.toString().toLowerCase().includes(searchText) ||
          (user.Type === 1 ? "main store" : "sub store").includes(searchText) ||
          user.Code?.toString().toLowerCase().includes(searchText)
        );
      })
    : [];

  const handleChangePage = useCallback(
    (event, newPage) => setPage(newPage),
    []
  );

  const handleChangeRowsPerPage = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }, []);

  const userFromStorage = getUserFromLocalStorage();
  const currentUser = user || userFromStorage;

  // Add state to track if component is mounted to prevent hydration mismatch
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <WonderlaLoader />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f7fa] to-[#c3cfe2] p-8 mt-5">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white mb-6 rounded-2xl shadow-lg px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1">Location Management</h1>
          <p className="opacity-90">
            Manage Locations for{" "}
            {isMounted ? currentUser?.BranchName || "Branch" : "Branch"}
          </p>
        </div>
        <button
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-300 to-yellow-400 text-gray-800 font-bold rounded-full px-6 py-3 shadow-lg hover:scale-105 transition-all mt-4 sm:mt-0"
          onClick={handleOpenDialog}
        >
          <FaPlus />
          Add New Location
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6 rounded-xl shadow-md bg-white px-4 py-3 flex items-center">
        <span className="text-gray-400 mr-2">
          <FaSearch />
        </span>
        <input
          type="text"
          className="flex-1 outline-none border-none bg-transparent text-gray-700 placeholder-gray-400"
          placeholder="Search by Location Name, Location Type, Code"
          value={filterText}
          onChange={handleFilterChange}
        />
      </div>

      {/* Table */}
      <div className="rounded-xl shadow-md bg-white overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gradient-to-r from-[#f8f9ff] to-[#e6f3ff]">
              <th className="py-3 px-4 text-left font-bold text-gray-700 w-12">
                SINO
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Code
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Location Type
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Location Name
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Status
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : filteredUsers.length > 0 ? (
              filteredUsers
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((user, index) => (
                  <tr
                    key={`${user.ID}-${index}`}
                    className="hover:bg-[#f5f7fa] transition-colors"
                  >
                    <td className="py-2 px-4">
                      {page * rowsPerPage + index + 1}
                    </td>
                    <td className="py-2 px-4">{user.Code}</td>
                    <td className="py-2 px-4">
                      {user.Type === 1 ? "Main Store" : "Sub Store"}
                    </td>
                    <td className="py-2 px-4">{user.LocationName}</td>
                    <td className="py-2 px-4">
                      <span
                        className={`inline-block font-bold rounded-xl px-4 py-1 text-xs text-white ${
                          user.Status === 0
                            ? "bg-gradient-to-r from-green-500 to-green-400"
                            : "bg-gradient-to-r from-red-500 to-red-400"
                        }`}
                      >
                        {user.Status === 0 ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-2 px-4">
                      <div className="flex gap-2">
                        {canEditPage("Location") && (
                          <button
                            className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 transition"
                            onClick={() => handleEdit(user)}
                            title="Edit Location"
                          >
                            <FaEdit className="text-blue-600" />
                          </button>
                        )}
                        {canDeletePage("Location") && (
                          <button
                            className="p-2 rounded-full bg-red-100 hover:bg-red-200 transition"
                            onClick={() => handleDelete(user)}
                            title="Delete Location"
                          >
                            <FaTrash className="text-red-600" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-400">
                  No locations found
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {/* Pagination */}
        <div className="flex flex-col md:flex-row items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-2">
          <div className="flex items-center space-x-2 my-2 md:my-0">
            <span className="text-sm text-gray-600">Rows per page:</span>
            <select
              className="border rounded px-2 py-1 text-sm"
              value={rowsPerPage}
              onChange={handleChangeRowsPerPage}
            >
              {[5, 10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => setPage(0)}
              disabled={page === 0}
              aria-label="First Page"
            >
              {"<<"}
            </button>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
              aria-label="Previous Page"
            >
              {"<"}
            </button>
            <span className="text-sm text-gray-600">
              Page {filteredUsers.length === 0 ? 0 : page + 1} of{" "}
              {Math.ceil(filteredUsers.length / rowsPerPage)}
            </span>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => setPage(page + 1)}
              disabled={
                page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1
              }
              aria-label="Next Page"
            >
              {">"}
            </button>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() =>
                setPage(
                  Math.max(0, Math.ceil(filteredUsers.length / rowsPerPage) - 1)
                )
              }
              disabled={
                page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1
              }
              aria-label="Last Page"
            >
              {">>"}
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Location Modal */}
      <Modal open={openDialog} onClose={handleCloseDialog}>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="text-center text-2xl font-bold mb-2">
            {editMode ? "Edit Location" : "Add New Location"}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">Branch</label>
              <input
                type="text"
                value={isMounted ? currentUser?.BranchName || "" : ""}
                disabled
                className="w-full rounded-md bg-gray-100 border border-gray-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Location Type <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.locationType}
                onChange={handleLocationTypeChange}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Select Type</option>
                <option value="Main Store">Main Store</option>
                <option value="Sub Store">Sub Store</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Location Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.locationName}
                onChange={handleLocationNameChange}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2"
                placeholder="Enter location name"
              />
            </div>
            <div className="flex items-center mt-4 sm:mt-0">
              {/* Toggle Switch for Active Location */}
              <label
                htmlFor="active-location"
                className="flex items-center cursor-pointer select-none"
              >
                <div className="relative">
                  <input
                    id="active-location"
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={handleIsActiveChange}
                    className="sr-only"
                  />
                  <div
                    className={`w-11 h-6 rounded-full transition-colors duration-200 ${
                      formData.isActive ? "bg-green-400" : "bg-gray-300"
                    }`}
                  ></div>
                  <div
                    className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                      formData.isActive ? "translate-x-5" : ""
                    }`}
                  ></div>
                </div>
                <span className="ml-3 text-sm">Active Location</span>
              </label>
            </div>
          </div>
          <div className="flex justify-center mt-6">
            <button
              type="submit"
              disabled={loading}
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-6 py-2 shadow transition disabled:opacity-50"
            >
              {loading
                ? "Processing..."
                : editMode
                ? "Update Location"
                : "Create Location"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
              onClick={cancelDelete}
              type="button"
            >
              <FaTimes className="h-5 w-5" />
            </button>
            <div className="p-6">
              <div className="text-center text-xl font-bold mb-4 text-red-600">
                Confirm Deletion
              </div>
              <div className="text-center text-gray-600 mb-6">
                Are you sure you want to delete{" "}
                <span className="font-semibold">
                  {locationToDelete?.LocationName}
                </span>
                ?
              </div>
              <div className="flex justify-center gap-4">
                <button
                  type="button"
                  onClick={cancelDelete}
                  className="px-6 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Message Modal */}
      {errorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
              onClick={closeErrorModal}
              type="button"
            >
              <FaTimes className="h-5 w-5" />
            </button>
            <div className="p-6">
              <div className="text-center text-xl font-bold mb-4 text-red-600">
                Cannot Delete Location
              </div>
              <div className="text-center text-gray-600 mb-6">
                {errorMessage}
              </div>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={closeErrorModal}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}