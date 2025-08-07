"use client";
import React, { useState, useEffect, useContext } from "react";
import { FaTrash } from "react-icons/fa";
import { UserContext } from "../../context/UserContext";
import { APIURL } from "../../../config/config";
import StockEntryList from "./components/StockEntryList";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import toast from "react-hot-toast";
import Axioscall from "@/app/Service/Axioscall";

export default function WonderlaStockEntryForm() {
  const { branches, selectedBranch, selectedLocation, user } =
    useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchName = selectedBranchObj ? selectedBranchObj.name : "";
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;

  const [stockTypes, setStockTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stockTypesLoading, setStockTypesLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemList, setItemList] = useState([]);
  const [items, setItems] = useState([]);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Refactored: use individual state variables
  const [remarks, setRemarks] = useState("");
  const [stockType, setStockType] = useState(null);
  const [currentItem, setCurrentItem] = useState({
    itemId: null,
    quantity: "",
  });
  const [validated, setvalidated] = useState(false);

  // Search states for autocomplete
  const [stockTypeSearch, setStockTypeSearch] = useState("");
  const [itemSearch, setItemSearch] = useState("");

  // Add state for dropdown open/close
  const [stockTypeDropdownOpen, setStockTypeDropdownOpen] = useState(false);
  const [itemDropdownOpen, setItemDropdownOpen] = useState(false);
  const { isValid } = useContext(UserContext);

  function getFormattedDate() {
    const now = new Date();
    return now.toLocaleString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  // Fetch Stock Types
  const fetchStockTypes = async () => {
    setStockTypesLoading(true);
    setLoading(true);
    try {
      const res = await Axioscall("GET", `GetAllStockType`);
      let rawData = [];
      const data = res.data;
      if (Array.isArray(data)) {
        rawData = Array.isArray(data[0]?.data) ? data[0].data : data;
      } else if (Array.isArray(data?.data)) {
        rawData = data.data;
      }
      console.log("GetAllStocks", rawData);

      const formattedData = rawData.map((item) => ({
        label: item.StockType,
        id: item.ID,
      }));

      setStockTypes(formattedData);
    } catch (error) {
      console.error("Error fetching Stock Types:", error);
      setStockTypes([]);
    } finally {
      setStockTypesLoading(false);
    }
  };

  // Fetch items when selectedBranch changes
  useEffect(() => {
    const fetchItems = async () => {
      setItemsLoading(true);
      setLoading(true);
      try {
        const branchId = selectedBranchObj?.id;

        const res = await Axioscall("GET", `GetAllItem`);
        if (res.data && Array.isArray(res.data.data)) {
          let filteredItems = res.data.data;
          console.log("GetAlllocation", res);

          if (branchId) {
            filteredItems = filteredItems.filter(
              (item) => item.BranchID === branchId
            );
          }
          // Filter out inactive items (Status === 2)
          filteredItems = filteredItems.filter((item) => item.Status !== 2);

          // Convert items to Autocomplete-friendly format
          const formatted = filteredItems.map((item) => ({
            id: item.ID,
            label: item.Name,
          }));

          setItemList(formatted);
        } else {
          setItemList([]);
        }
      } catch (error) {
        console.error("Error fetching items:", error);
        setItemList([]);
      } finally {
        setItemsLoading(false);
      }
    };

    fetchItems();
  }, [selectedBranch, branches]);

  useEffect(() => {
    fetchStockTypes();
  }, []);

  // Set loading to false only when both stockTypes and items are loaded
  useEffect(() => {
    if (!stockTypesLoading && !itemsLoading) {
      setLoading(false);
    }
  }, [stockTypesLoading, itemsLoading]);

  const handleAddItem = () => {
    if (!currentItem.itemId || !currentItem.quantity) return;

    const isDuplicate = items.some((i) => i.itemId === currentItem.itemId.id);
    if (isDuplicate) {
      toast.error("Item already added.");
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        itemId: currentItem.itemId.id,
        itemName: currentItem.itemId.label,
        quantity: currentItem.quantity,
      },
    ]);
    setCurrentItem({ itemId: null, quantity: "" });
    setItemSearch("");
  };

  const confirmDelete = (index) => {
    setDeleteIndex(index);
  };

  const handleConfirmDelete = () => {
    setItems((prev) => prev.filter((_, i) => i !== deleteIndex));
    setDeleteIndex(null);
  };

  const handleCancelDelete = () => {
    setDeleteIndex(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (items.length === 0) {
      alert("Please add at least one item.");
      return;
    }

    const branchId = parseInt(selectedBranchObj?.id) || 0;
    const userId = parseInt(user?.ID) || 0;
    const stockTypeId = stockType?.id || null;
    try {
      setLoading(true);
      // Build the payload as a single object with Items array
      const payload = {
        StockEntryID: 0, // or the actual ID for update
        Remarks: remarks,
        Date: new Date().toISOString(),
        UserID: userId,
        BranchID: branchId,
        StockType: stockTypeId,
        Items: items.map((item) => ({
          Quantity: parseFloat(item.quantity) || 0,
          ItemID: item.itemId,
        })),
      };
      await Axioscall("POST", `InsertStock`, payload);
      toast.success("Stock entry submitted successfully!");
      setReloadTrigger((prev) => prev + 1); // trigger reload in ViewStockEntry
      // Reset form
      setRemarks("");
      setStockType(null);
      setCurrentItem({ itemId: null, quantity: "" });
      setItems([]);
      setStockTypeSearch("");
      setItemSearch("");
      setvalidated(false);
    } catch (err) {
      console.error("Error submitting stock entry:", err);
      toast.error("Submission failed");
    } finally {
      setLoading(false);
    }
  };

  const dateParts = getFormattedDate().split(",");

  // Filter stock types based on search
  const filteredStockTypes = stockTypes.filter((type) =>
    type.label?.toLowerCase().includes(stockTypeSearch.toLowerCase())
  );

  // Filter items based on search
  const filteredItems = itemList.filter((item) =>
    item.label?.toLowerCase().includes(itemSearch.toLowerCase())
  );

  // Permission check for location type
  const [showNoPermission, setShowNoPermission] = useState(false);
  useEffect(() => {
    if (selectedLocation && selectedLocation.LocationType !== 1) {
      setShowNoPermission(true);
    } else {
      setShowNoPermission(false);
    }
  }, [selectedLocation]);

  if (showNoPermission) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in p-8 flex flex-col items-center">
          <button
            className="absolute top-3 right-3 text-gray-500 hover:text-red-500 text-xl cursor-pointer"
            onClick={() => {
              setShowNoPermission(false);
              // Optionally, redirect or clear selected location
              window.location.href = "/superadminModule";
            }}
            aria-label="Close"
            type="button"
          >
            &times;
          </button>
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            No Permission
          </h2>
          <p className="text-gray-700 text-center mb-6">
            You have no permission, only main location can access this page.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <WonderlaLoader />
      </div>
    );
  }
  if (!selectedLocation?.LocationName) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="text-xl font-bold text-red-600">
          You have no access
        </span>
      </div>
    );
  }

  return (
    <>
      <form noValidate onSubmit={(e) => isValid(e, handleSubmit, setvalidated)}>
        <div className="p-4 md:p-8 w-full min-h-screen bg-gray-50 shadow-lg mt-8">
          <h1 className="text-3xl font-bold text-center mb-4">Stock Entry</h1>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            <div>
              <p className="text-lg font-bold">
                Branch:{" "}
                <span className="text-blue-700">{selectedBranchName}</span>
              </p>
            </div>
            <div>
              <p className="text-lg font-bold">
                Location:{" "}
                <span className="text-blue-700">
                  {selectedLocation?.LocationName}
                </span>
              </p>
            </div>
            <div>
              <p className="text-lg font-bold">
                🕒 <span className="text-blue-700">{dateParts[0]}</span> | 📅{" "}
                <span className="text-blue-700">{dateParts[1]}</span>
              </p>
            </div>
          </div>

          {/* Stock Type and Remarks side by side, equal width/height */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            {/* Stock Type Combobox */}
            <div className="flex flex-col justify-end relative">
              <label className="block text-sm font-medium mb-2">
                Stock Type <span className="text-red-500">*</span>
              </label>
              

              <select
  value={stockType?.id || ""}
  onChange={(e) => {
    const selectedId = parseInt(e.target.value);
    const selectedStockType = stockTypes.find((st) => st.id === selectedId);
    setStockType(selectedStockType || null);
  }}
  required
  className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
>
  <option value="">Select stock type</option>
  {stockTypes.map((type) => (
    <option key={type.id} value={type.id}>
      {type.label}
    </option>
  ))}
</select>


              {validated && !stockType && (
                <p className="text-red-500 text-sm mt-1">
                  Please select a valid stock type.
                </p>
              )}
              {/* Dropdown list always below input */}
              {stockTypeDropdownOpen && stockTypeSearch && (
                <div className="absolute left-0 right-0 top-full z-20 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredStockTypes.length > 0 ? (
                    filteredStockTypes.map((type, index) => (
                      <div
                        key={type.id}
                        className={`px-3 py-2 hover:bg-blue-100 cursor-pointer ${
                          stockType && stockType.id === type.id
                            ? "bg-blue-50"
                            : ""
                        }`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setStockType(type);
                          setStockTypeSearch(type.label);
                          setStockTypeDropdownOpen(false);
                        }}
                      >
                        {type.label}
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-gray-500">
                      No stock types found
                    </div>
                  )}
                </div>
              )}
            </div>
            {/* Remarks */}
            <div className="flex flex-col justify-end">
              <label className="block text-sm font-medium mb-2">Remarks</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                required
                className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                style={{ minHeight: "48px", maxHeight: "48px" }}
              />
              {validated && !remarks && (
                <p className="text-red-500 text-sm mt-1">
                  Remarks are required.
                </p>
              )}
            </div>
          </div>

          <hr className="my-6 border-gray-300" />

          <h2 className="text-xl font-bold mb-4">Add Items</h2>

          <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
            {/* Item Combobox */}
            <div className="sm:col-span-3 relative flex flex-col justify-end">
              <label className="block text-sm font-medium mb-2">
                Select Item <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={itemSearch}
                onChange={(e) => {
                  setItemSearch(e.target.value);
                  const match = itemList.find(
                    (it) =>
                      it.label.toLowerCase() === e.target.value.toLowerCase()
                  );
                  setCurrentItem({ ...currentItem, itemId: match || null });
                  setItemDropdownOpen(true);
                }}
                onFocus={() => {
                  setItemSearch(
                    currentItem.itemId ? currentItem.itemId.label : ""
                  );
                  setItemDropdownOpen(true);
                }}
                onBlur={() => setTimeout(() => setItemDropdownOpen(false), 100)}
                placeholder="Search or select item..."
                className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                style={{ minHeight: "48px" }}
                autoComplete="off"
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && itemSearch.length === 1) {
                    setCurrentItem({ ...currentItem, itemId: null });
                  }
                }}
              />

              {/* Dropdown list always below input */}
              {itemDropdownOpen && itemSearch && (
                <div className="absolute left-0 right-0 top-full z-20 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredItems.length > 0 ? (
                    filteredItems.map((item, index) => (
                      <div
                        key={item.id}
                        className={`px-3 py-2 hover:bg-blue-100 cursor-pointer ${
                          currentItem.itemId &&
                          currentItem.itemId.id === item.id
                            ? "bg-blue-50"
                            : ""
                        }`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setCurrentItem({ ...currentItem, itemId: item });
                          setItemSearch(item.label);
                          setItemDropdownOpen(false);
                        }}
                      >
                        {item.label}
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-gray-500">
                      No items found
                    </div>
                  )}
                </div>
              )}
              {/* {validated && !currentItem.itemId && (
    <p className="text-red-500 text-sm mt-1">Please select an item.</p>
  )} */}
            </div>

            <div className="sm:col-span-1">
              <label className="block text-sm font-medium mb-2">
                Quantity <span className="text-red-500">*</span>
              </label>
              {/* <input
                type="number"
                value={currentItem.quantity}
                onChange={(e) =>
                  setCurrentItem({ ...currentItem, quantity: e.target.value })
                }
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              /> */}
              <input
  type="number"
  value={currentItem.quantity}
  onChange={(e) => {
    const val = e.target.value;
    if (/^\d*$/.test(val)) {
      setCurrentItem({ ...currentItem, quantity: val });
    }
  }}
  onKeyDown={(e) => {
    if (
      ["e", "E", "+", "-", "."].includes(e.key)
    ) {
      e.preventDefault();
    }
  }}
  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
/>
              {/* {validated && items.length === 0 && (
        <p className="text-red-500 text-sm mb-4">
          At least one item must be added.
        </p>
      )} */}
            </div>

            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={handleAddItem}
                disabled={
                  !currentItem.itemId ||
                  !currentItem.quantity ||
                  isNaN(Number(currentItem.quantity)) ||
                  Number(currentItem.quantity) <= 0
                }
                className={`w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors cursor-pointer
    ${
      !currentItem.itemId ||
      !currentItem.quantity ||
      isNaN(Number(currentItem.quantity)) ||
      Number(currentItem.quantity) <= 0
        ? "opacity-50 cursor-not-allowed"
        : ""
    }`}
              >
                Add Item
              </button>
            </div>
          </div>

          {items.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="p-2 text-left">
                      <b>Item</b>
                    </th>
                    <th className="p-2 text-left">
                      <b>Quantity</b>
                    </th>
                    <th className="p-2 text-right">
                      <b>Action</b>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <td className="p-2">{item.itemName}</td>
                      <td className="p-2">{item.quantity}</td>
                      <td className="p-2 text-right">
                        <button
                          type="button"
                          onClick={() => confirmDelete(index)}
                          className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <button
            type="submit"
            className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white py-3 font-bold text-lg rounded-lg transition-colors cursor-pointer"
          >
            Submit Stock Entry
          </button>
          <StockEntryList
            reloadTrigger={reloadTrigger}
            selectedBranchId={selectedBranchId}
          />
        </div>

        {/* Delete Confirmation Dialog */}
        {deleteIndex !== null && (
          <div className="fixed inset-0 backdrop-blur bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
              <h3 className="text-lg font-bold mb-4">Confirm Deletion</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete this item?
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancelDelete}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </>
  );
}
