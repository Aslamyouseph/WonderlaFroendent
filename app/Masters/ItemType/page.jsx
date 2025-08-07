"use client";

import { useState, useEffect, useContext } from "react";
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTimes } from "react-icons/fa";
import { toast } from "react-hot-toast";
import axios from "axios"; // Import axios for API calls
import { APIURL } from "@/config/config";
import { UserContext } from "../../context/UserContext";
import { canEditPage, canDeletePage } from "@/app/utils/permissionUtils";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
const initialFormState = {};

const styles = {
  mainContainer: {
    background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
    minHeight: "100vh",
    padding: "24px",
  },
  headerCard: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    marginBottom: "24px",
    borderRadius: "16px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
  },
  addButton: {
    background: "linear-gradient(45deg, #ffd700 30%, #ffed4e 90%)",
    color: "#333",
    fontWeight: "bold",
    borderRadius: "25px",
    padding: "12px 24px",
    boxShadow: "0 4px 15px rgba(255,215,0,0.3)",
    border: "none",
    textTransform: "none",
    fontSize: "16px",
    transition: "all 0.3s ease",
  },
  tableCard: {
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
    overflow: "hidden",
  },
  statusActive: {
    background: "linear-gradient(45deg, #4caf50 30%, #81c784 90%)",
    color: "white",
  },
  statusInactive: {
    background: "linear-gradient(45deg, #f44336 30%, #e57373 90%)",
    color: "white",
  },
  dialogTitle: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    textAlign: "center",
    fontSize: "1.5rem",
    fontWeight: "bold",
  },
  yellowButton: {
    background: "#ffd700",
    color: "#333",
    fontWeight: "bold",
    borderRadius: "20px",
    padding: "8px 16px",
    boxShadow: "0 2px 8px rgba(255,215,0,0.3)",
    border: "none",
    textTransform: "none",
    transition: "all 0.3s ease",
  },
};

export default function ItemType({ selectedBranch, branches = [] }) {
  const { user } = useContext(UserContext);
  const [data, setData] = useState([]); //for raw API data
  const [itemTypes, setItemTypes] = useState([]); //used for filtering and rendering table rows
  const [openDialog, setOpenDialog] = useState(false); // modal form opening and closing
  const [formData, setFormData] = useState(initialFormState); //used for form values
  const [selectedData, setSelectedData] = useState(null); // used for helps decide if editing or adding.
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Fetch item types from API on component mount
  const fetchItemTypes = () => {
    setLoading(true);
    axios
      .get(`${APIURL}/GetItemTypeMaster`, {
        params: { BranchID: selectedBranch },
      })
      .then((response) => {
        const data = Array.isArray(response.data.data)
          ? response.data.data
          : [];
        setData(data);
      })
      .catch((error) => {
        toast.error("Failed to fetch item types", {
          duration: 2000,
          position: "top-right",
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItemTypes();
  }, [selectedBranch]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (item = null) => {
    if (item) {
      setFormData({
        ...item,
      });
      setSelectedData(item);
    } else {
      setFormData({
        ...initialFormState,
        UserId: user?.UserId || user?.UserID || user?.ID || 0,
        BranchID: user?.BranchID || 0,
      });
      setSelectedData(null);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData(initialFormState);
    setSelectedData(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // const handleStatusToggle = (e) => {
  //   setFormData((prev) => ({
  //     ...prev,
  //     isActive: e.target.checked,
  //   }));
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isUpdate = !!(selectedData && formData.ID > 0);
    const payload = {
      ...formData,
      UserId: user?.UserId || user?.UserID || user?.ID || formData.UserId,
      BranchID: user?.BranchID || formData.BranchID,
      ID: isUpdate ? formData.ID : 0,
    };

    try {
      // Call API to create or update item type
      setLoading(true);
      await axios.post(`${APIURL}/InsertItemTypeMaster`, payload);
      fetchItemTypes(); // <-- Fetch latest data after insert/update
      toast.success(
        isUpdate
          ? "Item Type updated successfully!"
          : "Item Type created successfully!",
        {
          duration: 2000,
          position: "top-right",
        }
      );
      handleCloseDialog();
    } catch (error) {
      console.error("Error saving item type:", error);
      toast.error("Failed to save item type", {
        duration: 2000,
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item) => {
    setItemToDelete(item);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      // Call API to delete item type
      await axios.post(`${APIURL}/DeleteItemType`, { ItemID: itemToDelete.ID });
      fetchItemTypes();
      toast.success("Item Type deleted successfully!", {
        duration: 2000,
        position: "top-right",
      });
      setDeleteModalOpen(false);
      setItemToDelete(null);
    } catch (error) {
      console.error("Error deleting item type:", error);
      toast.error("Failed to delete item type", {
        duration: 2000,
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  // Combined filtering: first by branch, then by search query
  const filteredData = data.filter((item) => {
    // First filter by branch
    const matchesBranch = user?.BranchID
      ? item.BranchID === user.BranchID
      : true;

    // If no search query, just return branch match
    if (!searchQuery.trim()) {
      return matchesBranch;
    }

    const searchTerm = searchQuery.toLowerCase().trim();

    // Then filter by search query
    const matchesSearch =
      (item.Name && item.Name.toLowerCase().includes(searchTerm)) ||
      (item.Description && item.Description.toLowerCase().includes(searchTerm));

    return matchesBranch && matchesSearch;
  });

  // Debug logging
  // console.log("Search Query:", searchQuery);
  // console.log("Total Data:", data.length);
  // console.log("Filtered Data:", filteredData.length);
  // console.log("Sample Data:", data.slice(0, 2));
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
      <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white mb-6 rounded-2xl shadow-lg px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1">Item Type Management</h1>
        </div>
        <button
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-300 to-yellow-400 text-gray-800 font-bold rounded-full px-6 py-3 shadow-lg hover:scale-105 transition-all mt-4 sm:mt-0"
          onClick={() => handleOpenDialog()}
        >
          <FaPlus className="text-xl" />
          Add New Item Type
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
          placeholder="Search by Type Name"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="rounded-xl shadow-md bg-white overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gradient-to-r from-[#f8f9ff] to-[#e6f3ff]">
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Name
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Description
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: rowsPerPage }).map((_, idx) => (
                  <tr key={idx}>
                    <td>
                      <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                    <td>
                      <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                    <td>
                      <div className="h-9 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                  </tr>
                ))
              : filteredData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item) => (
                    <tr
                      key={item.ID}
                      className="hover:bg-[#f5f7fa] transition-colors"
                    >
                      <td className="py-2 px-4">{item.Name}</td>
                      <td className="py-2 px-4">{item.Description}</td>
                      <td className="py-2 px-4">
                        <div className="flex gap-2">
                          {canEditPage("ItemType") && (
                            <button
                              className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 transition"
                              onClick={() => handleOpenDialog(item)}
                              title="Edit Item Type"
                            >
                              <FaEdit className="h-5 w-5 text-blue-600" />
                            </button>
                          )}
                          {canDeletePage("ItemType") && (
                            <button
                              className="p-2 rounded-full bg-red-100 hover:bg-red-200 transition"
                              onClick={() => handleDelete(item)}
                              title="Delete Item Type"
                            >
                              <FaTrash className="h-5 w-5 text-red-600" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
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
              {[5, 10, 25].map((n) => (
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
              Page {filteredData.length === 0 ? 0 : page + 1} of{" "}
              {Math.ceil(filteredData.length / rowsPerPage)}
            </span>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => setPage(page + 1)}
              disabled={
                page >= Math.ceil(filteredData.length / rowsPerPage) - 1
              }
              aria-label="Next Page"
            >
              {">"}
            </button>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() =>
                setPage(
                  Math.max(0, Math.ceil(filteredData.length / rowsPerPage) - 1)
                )
              }
              disabled={
                page >= Math.ceil(filteredData.length / rowsPerPage) - 1
              }
              aria-label="Last Page"
            >
              {">>"}
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Dialog */}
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
                {selectedData ? "Edit Item Type" : "Add New Item Type"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Type Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="Name"
                    value={formData.Name || ""}
                    onChange={handleInputChange}
                    required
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
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">
                    Description
                  </label>
                  <textarea
                    name="Description"
                    required
                    value={formData.Description || ""}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex justify-center mt-6">
                <button
                  type="submit"
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-6 py-2 shadow transition"
                >
                  {selectedData ? "Update" : "Create"}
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
                <span className="font-semibold">{itemToDelete?.Name}</span>?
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
    </div>
  );
}
