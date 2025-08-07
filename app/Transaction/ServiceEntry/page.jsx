"use client";
import React, { useState, useEffect, useContext } from "react";
import { FaTrash } from "react-icons/fa";
import { UserContext } from "../../context/UserContext";
import axios from "axios";
import { APIURL } from "../../../config/config";
import ServiceEntryList from "./components/ServiceEntryList";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import { toast } from "react-hot-toast";
import Axioscall from "@/app/Service/Axioscall";

export default function WonderlaServiceEntryForm() {
  const { branches, selectedBranch, selectedLocation, user } =
    useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchName = selectedBranchObj ? selectedBranchObj.name : "";
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;
  // Refactored state
  const [remarks, setRemarks] = useState("");
  const [serviceDate, setServiceDate] = useState(new Date().toISOString());
  const [currentItem, setCurrentItem] = useState({
    itemId: null,
    quantity: "",
  });
  const [items, setItems] = useState([]);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [itemList, setItemList] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [itemDropdownOpen, setItemDropdownOpen] = useState(false);

  const [availableQuantity, setAvailableQuantity] = useState(null);
  const [validated, setvalidated] = useState(false); //for validation
  const { isValid } = useContext(UserContext); // for validation

  useEffect(() => {
    const fetchAvailableQuantity = async () => {
      if (currentItem.itemId?.ItemID) {
        try {
          const res = await Axioscall(
            "GET",
            `GetAllExistingQuantityInStock?ItemID=${currentItem.itemId.ItemID}`
          );
          console.log(res, " res resr");
          setAvailableQuantity(res.data?.data?.ExistingQuantity ?? null);
        } catch (error) {
          console.error("Failed to fetch quantity:", error.message);
          setAvailableQuantity(null);
        }
      } else {
        setAvailableQuantity(null);
      }
    };

    fetchAvailableQuantity();
  }, [currentItem.itemId]);

  // Fetch items when selectedBranch changes
  useEffect(() => {
    const fetchStockItems = async () => {
      setItemsLoading(true);
      setLoading(true);
      try {
        const res = await Axioscall("GET", `GetAllStock`, {
          BranchID: selectedBranchId,
        });
        // Flatten all StockEntryItemS arrays and deduplicate by ItemID
        const allItems = (res.data.data || []).flatMap(
          (entry) => entry.StockEntryItemS || []
        );
        const uniqueItemsMap = {};
        allItems.forEach((item) => {
          if (!uniqueItemsMap[item.ItemID]) {
            uniqueItemsMap[item.ItemID] = {
              ItemID: item.ItemID,
              ItemName: item.ItemName,
            };
          }
        });
        const uniqueItems = Object.values(uniqueItemsMap);
        setItemList(uniqueItems);
      } catch (error) {
        setItemList([]);
      } finally {
        setItemsLoading(false);
        setLoading(false);
      }
    };
    fetchStockItems();
  }, [selectedBranch, branches]);

  const handleAddItem = () => {
    if (!currentItem.itemId || !currentItem.quantity) return;
    if (
      availableQuantity !== null &&
      Number(currentItem.quantity) > availableQuantity
    ) {
      toast.error("Cannot add more than available quantity!");
      return;
    }
    const isDuplicate = items.some(
      (i) => i.itemId === (currentItem.itemId.ItemID || currentItem.itemId.ID)
    );
    if (isDuplicate) {
      toast.error("Item already added.");
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        itemId:
          currentItem.itemId.ItemID ||
          currentItem.itemId.ID ||
          currentItem.itemId.id,
        itemName:
          currentItem.itemId.ItemName ||
          currentItem.itemId.Name ||
          currentItem.itemId.name,
        quantity: currentItem.quantity,
      },
    ]);
    setCurrentItem({ itemId: null, quantity: "" });
    setSearchTerm("");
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
    setSubmitting(true);
    const payload = {
      ID: 0,
      Remarks: remarks,
      ServiceDate: new Date().toISOString(),
      UserID: user?.ID,
      BranchID: selectedBranchObj?.id,
      Type: 1,
      ServicedId: 0,
      Items: items.map((item) => ({
        Quantity: parseFloat(item.quantity) || 0,
        ItemID: item.itemId,
      })),
    };
    console.log("Submitting:", payload);
    try {
      await axios.post(`${APIURL}/InsertServiceEntry`, payload);
      setReloadTrigger((prev) => prev + 1);
      toast.success("Service Entry submitted!");
      // Reset form
      setRemarks("");
      setServiceDate(new Date().toISOString());
      setItems([]);
      setCurrentItem({ itemId: null, quantity: "" });
      setDeleteIndex(null);
      setvalidated(false);
    } catch (err) {
      // Optionally handle error
    } finally {
      setSubmitting(false);
    }
  };

  // Filter items based on search term
  const filteredItems = itemList.filter((item) =>
    item.ItemName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Find the selected branch mapping
  const branchMapping = user?.UserBranchMapping?.find(
    (b) =>
      b.BranchCode === selectedBranch ||
      b.BranchID === branches.find((br) => br.code === selectedBranch)?.id
  );
  // Find the selected location object
  const selectedLocationObj = branchMapping?.UserLocationMapping?.find(
    (loc) => loc.LocationName === selectedLocation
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
        <div className="p-4 md:p-8  bg-gray-50 shadow-lg mt-8">
          <h1 className="text-3xl font-bold text-center mb-4">Service Entry </h1>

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
            {/* <div>
              <p className="text-lg font-bold">
                🕒{" "}
                {new Date(serviceDate).toLocaleDateString("en-IN", {
                  month: "numeric",
                  day: "numeric",
                  hour: "numeric",
                  minute: "numeric",
                })}{" "}
                | 📅{" "}
                <span className="text-blue-700">
                  {new Date(serviceDate).toLocaleDateString("en-IN", {
                    month: "numeric",
                    day: "numeric",
                    hour: "numeric",
                    minute: "numeric",
                  })}
                </span>
              </p>
            </div> */}

            <div className="col-span-full">
              <label className="block text-sm font-medium mb-2">Remarks</label>
              <textarea
                required
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={2}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <hr className="my-6 border-gray-300" />

          <h2 className="text-xl font-bold mb-4">Add Items</h2>

          <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
            <div className="sm:col-span-3 relative">
              <label className="block text-sm font-medium mb-2">
                Select Item <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setItemDropdownOpen(true);
                }}
                onFocus={() => setItemDropdownOpen(true)}
                onBlur={() => setTimeout(() => setItemDropdownOpen(false), 100)}
                placeholder="Search items..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {itemDropdownOpen && searchTerm && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredItems.map((item, index) => (
                    <div
                      key={item.ItemID || index}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setCurrentItem({ ...currentItem, itemId: item });
                        setSearchTerm(item.ItemName);
                        setItemDropdownOpen(false);
                      }}
                    >
                      {item.ItemName}
                    </div>
                  ))}
                  {filteredItems.length === 0 && (
                    <div className="px-3 py-2 text-gray-500">
                      No items found
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="sm:col-span-1">
              <label className="block text-sm font-medium mb-2">
                Quantity
                {typeof availableQuantity !== "undefined" && (
                  <span className="text-xs text-gray-500 ml-2">
                    (Available: {availableQuantity ?? "0"})
                  </span>
                )}
              </label>
              <input
                type="number"
                value={currentItem.quantity}
                max={availableQuantity ?? undefined}
                min={1}
                onChange={(e) => {
                  let value = e.target.value;
                  if (
                    availableQuantity !== null &&
                    Number(value) > availableQuantity
                  ) {
                    value = availableQuantity;
                    toast.error("Cannot enter more than available quantity!");
                  }
                  setCurrentItem({ ...currentItem, quantity: value });
                  if (validated && e.target.value) {
                    setvalidated(false);
                  }
                }}
                className="w-full h-11 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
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

          {items.length === 0 && validated && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
              <strong>Validation Error:</strong> Add at least one item to submit
              the service entry.
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className={`w-full mt-6 py-3 font-bold text-lg rounded-lg transition-colors cursor-pointer ${
              submitting || items.length === 0
                ? "bg-gray-400 opacity-50 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            {submitting ? "Submitting..." : "Submit Service Entry"}
          </button>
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
      <div className="p-4 md:p-8 bg-gray-50 shadow-lg mt-2">
        <ServiceEntryList
          reloadTrigger={reloadTrigger}
          selectedBranchId={selectedBranchId}
        />
      </div>
    </>
  );
}
