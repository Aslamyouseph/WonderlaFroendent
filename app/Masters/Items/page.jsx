"use client";

import { useState, useEffect, useContext } from "react";
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTimes } from "react-icons/fa";
import axios from "axios";
import { APIURL } from "@/config/config";
import { UserContext } from "../../context/UserContext";
import { canEditPage, canDeletePage } from "@/app/utils/permissionUtils";
import toast from "react-hot-toast";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
const initialFormState = {
  ID: 0,
  Number: 0,
  NumberFormat: "",
  Name: "",
  Description: "",
  BranchID: 0,
  ItemTypeId: 0,
  LocationId: 0,
  Status: 0,
  isActive: true,
};

// Helper function to determine if status is active
const isStatusActive = (status) => {
  return status === 0 || status === "0";
};

// Helper function to convert boolean to status number
const booleanToStatus = (isActive) => {
  return isActive ? 0 : 2;
};

export default function Items({ selectedBranch, branches = [] }) {
  const { user } = useContext(UserContext);
  const [data, setData] = useState([]);
  const [itemTypes, setItemTypes] = useState([]);
  const [units, setUnits] = useState([]);
  const [locations, setLocations] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [selectedData, setSelectedData] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch items from API on component mount
  const fetchItems = () => {
    setLoading(true);
    const branchId = user?.BranchID;
    axios
      .get(`${APIURL}/GetAllItem`, {
        params: { BranchID: branchId },
      })
      .then((response) => {
        console.log("fetch item data", response);
        const data = Array.isArray(response.data.data)
          ? response.data.data
          : [];
        setData(data);
        console.log("setData fo get all items", data);
      })
      .catch((error) => {
        console.error("Error fetching items:", error);
        toast.error("Failed to fetch items", {
          duration: 2000,
          position: "top-right",
        });
      })
      .finally(() => setLoading(false));
  };

  // Fetch supporting data (item types, units, locations)
  const fetchSupportingData = () => {
    setLoading(true);
    const branchId = user?.BranchID;

    // Fetch item types
    axios
      .get(`${APIURL}/GetItemTypeMaster`, { params: { BranchID: branchId } })
      .then((response) => {
        setItemTypes(
          Array.isArray(response.data.data) ? response.data.data : []
        );
      })
      .catch((error) => {
        console.error("Error fetching item types:", error);
        toast.error("Failed to fetch item types", {
          duration: 2000,
          position: "top-right",
        });
      });

    // Fetch locations
    axios
      .get(`${APIURL}/GetAllLocation`, { params: { BranchID: branchId } })
      .then((response) => {
        setLocations(
          Array.isArray(response.data.data) ? response.data.data : []
        );
      })
      .catch((error) => {
        console.error("Error fetching locations:", error);
        toast.error("Failed to fetch locations", {
          duration: 2000,
          position: "top-right",
        });
      });

    // Fetch units
    axios
      .get(`${APIURL}/GetAllUnits`, { params: { BranchID: branchId } })
      .then((response) => {
        setUnits(Array.isArray(response.data.data) ? response.data.data : []);
      })
      .catch((error) => {
        console.error("Error fetching units:", error);
        toast.error("Failed to fetch units", {
          duration: 2000,
          position: "top-right",
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user?.BranchID) {
      fetchItems();
      fetchSupportingData();
    }
  }, [user?.BranchID]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (item = null) => {
    if (item) {
      // Map ItemTypeId by name for editing
      const matchedItemType = itemTypes.find(
        (type) => type.Name === item.ItemTypeName
      );

      setFormData({
        ID: item.ID,
        Number: item.Number || 0,
        NumberFormat: item.NumberFormat || "",
        Name: item.Name || "",
        Description: item.Description || "",
        BranchID: user?.BranchID || 0,
        ItemTypeId: matchedItemType ? matchedItemType.ID : 0,
        LocationId: 1,
        Status: item.Status,
        isActive: isStatusActive(item.Status),
      });
      setSelectedData(item);
    } else {
      setFormData({
        ...initialFormState,
        BranchID: user?.BranchID || 0,
        Status: 0,
        isActive: true,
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
    if (name === "ItemTypeId" || name === "LocationId") {
      setFormData((prev) => ({
        ...prev,
        [name]: Number(value),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleStatusChange = (e) => {
    const isActive = e.target.checked;
    setFormData((prev) => ({
      ...prev,
      isActive: isActive,
      Status: booleanToStatus(isActive),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isUpdate = !!(selectedData && formData.ID > 0);

    // Get user from localStorage to ensure UserID is present
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const userId = storedUser.UserID || storedUser.ID || 0;

    const payload = {
      ID: isUpdate ? formData.ID : 0,
      Name: formData.Name,
      Description: formData.Description,
      UserID: Number(userId),
      BranchID: Number(user?.BranchID || formData.BranchID),
      ItemTypeId: Number(formData.ItemTypeId),
      LocationId: 1,
      Status: booleanToStatus(formData.isActive),
    };

    try {
      setLoading(true);
      await axios.post(`${APIURL}/InsertItem`, payload);
      fetchItems(); // Fetch latest data after insert/update
      toast.success(
        isUpdate ? "Item updated successfully!" : "Item created successfully!",
        {
          position: "top-center",
        }
      );
      handleCloseDialog();
    } catch (error) {
      console.error("Error saving item:", error);
      if (error.response && error.response.data) {
        toast.error(
          error.response.data.message ||
            JSON.stringify(error.response.data) ||
            "Failed to save item"
        );
      } else {
        toast.error("Failed to save item");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item) => {
    // Check if item is inactive
    if (!isStatusActive(item.Status)) {
      setErrorMessage(`You cannot delete inactive item ${item.Name}`);
      setErrorModalOpen(true);
      return;
    }

    setItemToDelete(item);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      await axios.post(`${APIURL}/DeleteItem`, { ItemID: itemToDelete.ID });
      fetchItems(); // Fetch latest data after delete
      toast.success("Item deleted successfully!", {
        duration: 2000,
        position: "top-right",
      });
      setDeleteModalOpen(false);
      setItemToDelete(null);
    } catch (error) {
      console.error("Error deleting item:", error);
      toast.error("Failed to delete item", {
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

  const closeErrorModal = () => {
    setErrorModalOpen(false);
    setErrorMessage("");
  };

  // Filter data based on search query and branch
  const filteredData = data.filter((item) => {
    const matchesBranch = user?.BranchID
      ? item.BranchID === user.BranchID
      : true;
    return (
      matchesBranch &&
      ((item.Name &&
        item.Name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.NumberFormat &&
          item.NumberFormat.toLowerCase().includes(
            searchQuery.toLowerCase()
          )) ||
        (item.Description &&
          item.Description.toLowerCase().includes(searchQuery.toLowerCase())))
    );
  });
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
          <h1 className="text-3xl font-bold mb-1">Item Management</h1>
        </div>
        <button
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-300 to-yellow-400 text-gray-800 font-bold rounded-full px-6 py-3 shadow-lg hover:scale-105 transition-all mt-4 sm:mt-0"
          onClick={() => handleOpenDialog()}
        >
          <FaPlus className="text-xl" />
          Add New Item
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
          placeholder="Search by Name, Number Format, Description..."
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
                SINO
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Item Code
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Name
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Description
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
            {loading
              ? Array.from({ length: rowsPerPage }).map((_, idx) => (
                  <tr key={idx}>
                    {Array.from({ length: 6 }).map((_, cellIdx) => (
                      <td key={cellIdx}>
                        <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                      </td>
                    ))}
                  </tr>
                ))
              : filteredData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item, index) => (
                    <tr
                      key={item.ID}
                      className="hover:bg-[#f5f7fa] transition-colors"
                    >
                      <td className="py-2 px-4">
                        {page * rowsPerPage + index + 1}
                      </td>
                      <td className="py-2 px-4">{item.NumberFormat}</td>
                      <td className="py-2 px-4">{item.Name}</td>
                      <td className="py-2 px-4">{item.Description || "-"}</td>
                      <td className="py-2 px-4">
                        <span
                          className={`inline-block font-bold rounded-xl px-4 py-1 text-xs text-white ${
                            isStatusActive(item.Status)
                              ? "bg-gradient-to-r from-green-500 to-green-400"
                              : "bg-gradient-to-r from-red-500 to-red-400"
                          }`}
                        >
                          {isStatusActive(item.Status) ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-2 px-4">
                        <div className="flex gap-2">
                          {canEditPage("Items") && (
                            <button
                              className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 transition"
                              onClick={() => handleOpenDialog(item)}
                              title="Edit Item"
                            >
                              <FaEdit className="h-5 w-5 text-blue-600" />
                            </button>
                          )}
                          {canDeletePage("Items") && (
                            <button
                              className="p-2 rounded-full bg-red-100 hover:bg-red-200 transition"
                              onClick={() => handleDelete(item)}
                              title="Delete Item"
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
                {selectedData ? "Edit Item" : "Add New Item"}
              </div>
              <div className="mb-4">
                <span className="block text-lg font-semibold mb-1">
                  Item Code: {formData.NumberFormat}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="Name"
                    value={formData.Name}
                    onChange={handleInputChange}
                    required
                    maxLength={50}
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
                    Item Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="ItemTypeId"
                    value={formData.ItemTypeId || ""}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="">Select Item Type</option>
                    {itemTypes
                      .filter((itc) => itc.BranchID === user?.BranchID)
                      .map((itc) => (
                        <option key={itc.ID} value={itc.ID}>
                          {itc.Name}
                        </option>
                      ))}
                  </select>
                  <span className="text-xs text-gray-500 ml-1">
                    Current:{" "}
                    {itemTypes.find(
                      (t) => Number(t.ID) === Number(formData.ItemTypeId)
                    )?.Name || "None"}
                  </span>
                </div>
                {/* <div>
                  <label className="block text-sm font-medium mb-1">
                    Location
                  </label>
                  <select
                    name="LocationId"
                    value={formData.LocationId || ""}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="">Select Location</option>
                    {locations
                      .filter(
                        (loc) => Number(loc.BranchID) === Number(user?.BranchID)
                      )
                      .map((loc) => (
                        <option key={loc.ID} value={loc.ID}>
                          {loc.LocationName}
                        </option>
                      ))}
                  </select>
                  <span className="text-xs text-gray-500 ml-1">
                    Current:{" "}
                    {locations
                      .filter(
                        (l) => Number(l.BranchID) === Number(user?.BranchID)
                      )
                      .find((l) => Number(l.ID) === Number(formData.LocationId))
                      ?.LocationName || "None"}
                  </span>
                </div> */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">
                    Description
                  </label>
                  <textarea
                    name="Description"
                    value={formData.Description}
                    onChange={handleInputChange}
                    rows={4}
                    maxLength={255}
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center mt-2">
                  <label
                    htmlFor="active-item"
                    className="flex items-center cursor-pointer select-none"
                  >
                    <div className="relative">
                      <input
                        id="active-item"
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={handleStatusChange}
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
                    <span className="ml-3 text-sm">Active Item</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-center mt-6">
                <button
                  type="submit"
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-6 py-2 shadow transition"
                  disabled={loading}
                >
                  {loading ? "Saving..." : selectedData ? "Update" : "Create"}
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
                Cannot Delete Item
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
