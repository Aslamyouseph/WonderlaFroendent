"use client";

import { useState, useEffect, useContext } from "react";
import { toast } from "react-hot-toast";
import { UserContext } from "../../context/UserContext";
import { canEditPage, canDeletePage } from "@/app/utils/permissionUtils";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaTimes,
  FaMapMarkerAlt,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa";
import Axioscall from "@/app/Service/Axioscall";

const initialFormState = {
  fullName: "",
  email: "",
  mobile: "",
  address: "",
  contractorDetails: "",
  isActive: true,
};

export default function Contractor({ selectedBranch, branches = [] }) {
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
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [emailError, setEmailError] = useState("");

  // Fetch contractors from API on component mount or branch change
  const fetchContractors = async () => {
    setLoading(true);
    const branchId = user?.BranchID;
    try {
      const res = await Axioscall("GET", `GetAllContractors`, {
        BranchID: branchId,
      });
      let contractorsData = [];
      if (Array.isArray(res.data) && res.data.length > 0) {
        if (res.data[0]?.data && Array.isArray(res.data[0].data)) {
          contractorsData = res.data[0].data;
        } else {
          contractorsData = res.data;
        }
      } else if (res.data?.data && Array.isArray(res.data.data)) {
        contractorsData = res.data.data;
      } else if (Array.isArray(res.data)) {
        contractorsData = res.data;
      }
      // Filter contractors by current branch (like Items page)
      const filteredContractors = contractorsData.filter(
        (contractor) => contractor.BranchID === branchId
      );
      setUsers(filteredContractors);
    } catch (error) {
      console.error("Error fetching contractors:", error);
      toast.error("Failed to fetch contractors.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContractors();
  }, [selectedBranch, user?.BranchID]);

  const handleOpenDialog = () => {
    setOpenDialog(true);
    setEditMode(false);
    setFormData(initialFormState);
    setEmailError("");
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData(initialFormState);
    setEditMode(false);
    setSelectedUser(null);
    setEmailError("");
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      ID: user.ID || "",
      fullName: user.Name || "",
      email: user.Email || "",
      BranchID: user.BranchID,
      BranchName: user.BranchName || "",
      mobile: user.Mobile || "",
      address: user.Address || "",
      contractorDetails: user.ContactorDetails || user.ContractorDetails || "",
      // Set isActive to true if Status is 0 (Active), false if 2 (Inactive)
      isActive: user.Status === 0 || user.Status === "0",
    });
    setEditMode(true);
    setOpenDialog(true);
    setEmailError("");
  };

  const handleDelete = async (user) => {
    // Check if user is inactive
    if (user.Status === 2 || user.Status === "2") {
      setErrorMessage(`You cannot delete inactive user ${user.Name}`);
      setErrorModalOpen(true);
      return;
    }

    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      const ContractorId = {
        ContractorID: userToDelete.ID,
      };
      await Axioscall("POST", `DeleteContractor`, ContractorId);
      toast.success("Contractor deleted successfully!");
      fetchContractors();
      setDeleteModalOpen(false);
      setUserToDelete(null);
    } catch (err) {
      console.error("Delete error:", err);
      toast.error(err?.response?.data?.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  const closeErrorModal = () => {
    setErrorModalOpen(false);
    setErrorMessage("");
  };

  // Email validation function
  const validateEmail = (email) => {
    if (!email.trim()) {
      setEmailError("Email is required");
      return false;
    }
    
    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    
    // Check for duplicate email (excluding current contractor in edit mode)
    const isDuplicate = users.some(contractor => 
      contractor.Email?.toLowerCase() === email.toLowerCase() && 
      contractor.ID !== formData.ID
    );
    
    if (isDuplicate) {
      setEmailError("Email already exists");
      return false;
    }
    
    setEmailError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate email before submitting
    const isEmailValid = validateEmail(formData.email);
    if (!isEmailValid) {
      return;
    }

    const currentUser = user || {};
    const branchObj = branches.find((b) => b.code === selectedBranch);

    // Correct status mapping:
    // - When isActive is true, status should be 0
    // - When isActive is false, status should be 2
    const status = formData.isActive ? 0 : 2;

    const payload = {
      ...(editMode && selectedUser?.ID ? { ID: selectedUser.ID } : { ID: 0 }),
      Name: formData.fullName.trim(),
      Email: formData.email.trim(),
      Mobile: formData.mobile.trim(),
      Address: formData.address.trim(),
      ContractorDetails: formData.contractorDetails.trim(),
      BranchID: branchObj
        ? branchObj.id
        : selectedBranch || currentUser.BranchID,
      BranchName: branchObj ? branchObj.name : "",
      Status: status, // This is the corrected status mapping
      UserID: currentUser.ID || currentUser.UserID,
      UserName: currentUser.UserName || currentUser.Name || "",
    };

    try {
      setLoading(true);
      const response = await Axioscall("POST", `InsertContractor`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      if (editMode && selectedUser?.ID) {
        toast.success("Contractor updated successfully!");
      } else {
        toast.success("Contractor added successfully!");
      }

      fetchContractors();
      handleCloseDialog();
    } catch (err) {
      console.error("Submit error:", err);
      console.error("Error response:", err?.response?.data);
      
      const errorMessage = err?.response?.data?.message || 
                          err?.response?.data?.error || 
                          err?.response?.data?.Message || 
                          err?.response?.data?.Error || 
                          err?.response?.data?.toString() || 
                          err.message || 
                          "Operation failed";
      
      // Check for duplicate key constraint errors
      if (errorMessage.includes("UNIQUE KEY constraint") || errorMessage.includes("duplicate key")) {
        // Check if it's an email duplicate based on the duplicate value
        const duplicateValue = errorMessage.match(/duplicate key value is \(([^)]+)\)/i);
        
        if (duplicateValue && duplicateValue[1]) {
          const value = duplicateValue[1];
          
          // Check if the duplicate value is an email (contains @)
          if (value.includes('@')) {
            toast.error(`Email "${value}" is already exists, try another email`, {
              duration: 4000,
              position: "top-right",
            });
            setEmailError("Email already exists");
          } else {
            // Generic duplicate error
            toast.error("This record already exists. Please check your input.", {
              duration: 4000,
              position: "top-right",
            });
          }
        } else {
          // Fallback: check error message content
          if (errorMessage.toLowerCase().includes("email")) {
            toast.error(`Email "${formData.email}" is already exists, try another email`, {
              duration: 4000,
              position: "top-right",
            });
            setEmailError("Email already exists");
          } else {
            toast.error("This record already exists. Please check your input.", {
              duration: 4000,
              position: "top-right",
            });
          }
        }
      } else {
        // Other server errors
        toast.error(errorMessage, { duration: 3000, position: "top-right" });
      }
    }
  };

  const filteredUsers = Array.isArray(users)
    ? users.filter((user) =>
        ["Name", "Email", "Mobile", "Address", "BranchName"].some((field) =>
          user[field]?.toLowerCase().includes(filterText.toLowerCase())
        )
      )
    : [];

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <WonderlaLoader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f7fa] to-[#c3cfe2] p-6 md:p-10">
      {/* Header */}
      <div className="mt-5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white mb-6 rounded-2xl shadow-lg px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1">Contractor Management</h1>
          <p className="opacity-90">
            Manage Contractors, roles and permissions
          </p>
        </div>
        <button
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-300 to-yellow-400 text-gray-800 font-bold rounded-full px-6 py-3 shadow-lg hover:scale-105 transition-all mt-4 sm:mt-0"
          onClick={handleOpenDialog}
        >
          <FaPlus className="text-xl" />
          Add New Contractor
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6 rounded-xl shadow-md bg-white px-4 py-3 flex items-center">
        <span className="text-gray-400 mr-2">
          <FaSearch className="h-5 w-5" />
        </span>
        <input
          type="text"
          className="flex-1 outline-none border-none bg-transparent text-gray-700 placeholder-gray-400"
          placeholder="Search by name, Address, Email, Mobile..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="rounded-xl shadow-md bg-white overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gradient-to-r from-[#f8f9ff] to-[#e6f3ff]">
              <th className="py-3 px-4 text-left font-bold text-gray-700 w-12">
                SI.NO
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Name
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Branch
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Address
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Email / Mobile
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
            {filteredUsers.length > 0 ? (
              filteredUsers
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((user, index) => (
                  <tr
                    key={user.ID}
                    className="hover:bg-[#f5f7fa] transition-colors"
                  >
                    <td className="py-2 px-4">
                      {page * rowsPerPage + index + 1}
                    </td>
                    <td className="py-2 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                          {user.Name && user.Name.length > 0
                            ? user.Name.split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()
                            : "?"}
                        </div>
                        <span className="font-semibold">{user.Name}</span>
                      </div>
                    </td>
                    <td className="py-2 px-4">{user.BranchName || "-"}</td>
                    <td className="py-2 px-4 flex items-center gap-2">
                      <FaMapMarkerAlt className="h-4 w-4 text-gray-400" />
                      <span>{user.Address || "-"}</span>
                    </td>
                    <td className="py-2 px-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <FaEnvelope className="h-4 w-4 text-gray-400" />
                          <span>{user.Email || "-"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FaPhone className="h-4 w-4 text-gray-400" />
                          <span>{user.Mobile || "-"}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-4">
                      <span
                        className={`inline-block font-bold rounded-xl px-4 py-1 text-xs text-white ${
                          user.Status === 0 || user.Status === "0"
                            ? "bg-gradient-to-r from-green-500 to-green-400"
                            : "bg-gradient-to-r from-red-500 to-red-400"
                        }`}
                      >
                        {user.Status === 0 || user.Status === "0"
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>
                    <td className="py-2 px-4">
                      <div className="flex gap-2">
                        {canEditPage("Contractor") && (
                          <button
                            className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 transition"
                            onClick={() => handleEdit(user)}
                            title="Edit Contractor"
                          >
                            <FaEdit className="h-5 w-5 text-blue-600" />
                          </button>
                        )}
                        {canDeletePage("Contractor") && (
                          <button
                            className="p-2 rounded-full bg-red-100 hover:bg-red-200 transition"
                            onClick={() => handleDelete(user)}
                            title="Delete Contractor"
                          >
                            <FaTrash className="h-5 w-5 text-red-600" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-400">
                  No contractors found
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

      {/* Add/Edit Contractor Modal */}
      {openDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative animate-fade-in">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
              onClick={handleCloseDialog}
              type="button"
            >
              <FaTimes className="h-5 w-5" />
            </button>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="text-center text-2xl font-bold mb-2">
                {editMode ? "Edit Contractor" : "Add New Contractor"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (emailError) {
                        validateEmail(e.target.value);
                      }
                    }}
                    onBlur={(e) => validateEmail(e.target.value)}
                    required
                    className={`w-full rounded-md border px-3 py-2 ${
                      emailError ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {emailError && (
                    <p className="text-red-500 text-xs mt-1">{emailError}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Mobile
                  </label>
                  <input
                    type="text"
                    value={formData.mobile}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Only allow numeric input and limit to 10 digits
                      if (/^\d{0,10}$/.test(value)) {
                        setFormData({ ...formData, mobile: value });
                      }
                    }}
                    required
                    maxLength={10}
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Branch
                  </label>
                  <input
                    type="text"
                    value={user?.BranchName || ""}
                    disabled
                    className="w-full rounded-md bg-gray-100 border border-gray-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Address
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Contractor Details
                  </label>
                  <textarea
                    value={formData.contractorDetails}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contractorDetails: e.target.value,
                      })
                    }
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                    rows={3}
                  />
                </div>
                <div className="flex items-center mt-4 sm:mt-0">
                  <label
                    htmlFor="active-contractor"
                    className="flex items-center cursor-pointer select-none"
                  >
                    <div className="relative">
                      <input
                        id="active-contractor"
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            isActive: e.target.checked,
                          })
                        }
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
                    <span className="ml-3 text-sm">Active Contractor</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-center mt-6">
                <button
                  type="submit"
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-6 py-2 shadow transition"
                >
                  {editMode ? "Update Contractor" : "Create Contractor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                <span className="font-semibold">{userToDelete?.Name}</span>?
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
                Cannot Delete User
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
