"use client";
import React, { useState, useEffect, useContext } from "react";
import { FaTrash } from "react-icons/fa";
import { UserContext } from "../../context/UserContext";
import WriteOffList from "./components/WriteOffList";
import toast from "react-hot-toast";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import Axioscall from "@/app/Service/Axioscall";

export default function WonderlaServiceEntryForm() {
  const { branches, selectedBranch, selectedLocation, user } =
    useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchName = selectedBranchObj ? selectedBranchObj.name : "";
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;

  const [reloadTrigger, setReloadTrigger] = useState(0);

  const getFormattedDate = () => {
    const now = new Date();
    return now.toLocaleString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const [entry, setEntry] = useState({
    remarks: "",
    serviceDate: getFormattedDate(),
    systime: getFormattedDate(),
    branch: selectedBranchName,
    user: user?.Name || "",
  });

  const [currentItem, setCurrentItem] = useState({
    itemId: null,
    quantity: "",
  });

  const [items, setItems] = useState([]);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [itemList, setItemList] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [itemSearch, setItemSearch] = useState("");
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

  // Fetch items for selected branch
  useEffect(() => {
    const fetchItems = async () => {
      setItemsLoading(true);
      setLoading(true);
      try {
        const res = await Axioscall("GET", "GetAllStock", {
          BranchID: selectedBranchId,
        });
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
    fetchItems();
  }, [selectedBranchId, branches]);

  const handleEntryChange = (field, value) => {
    setEntry({ ...entry, [field]: value });
  };

  const handleAddItem = () => {
    if (!currentItem.itemId || !currentItem.quantity) return;
    setItems((prev) => [
      ...prev,
      {
        itemId: currentItem.itemId.ItemID,
        itemName: currentItem.itemId.ItemName,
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
    if (!user?.ID || !selectedBranchObj?.id) {
      toast.error("User or branch not selected.");
      return;
    }
    if (items.length === 0) {
      toast.error("Please add at least one item.");
      return;
    }
    const payload = {
      ID: 0,
      Remark: entry.remarks,
      UserID: user.ID,
      BranchID: selectedBranchObj.id,
      Items: items.map((item) => ({
        Quantity: parseInt(item.quantity, 10) || 0,
        ItemID: item.itemId,
      })),
    };
    try {
      await Axioscall("POST", `InsertWriteOffEntry`, payload);
      toast.success("Write-off submitted!");
      setReloadTrigger((prev) => prev + 1); // trigger reload in ViewStockEntry

      const formatted = getFormattedDate();
      setEntry({
        remarks: "",
        serviceDate: formatted,
        systime: formatted,
        branch: selectedBranchName,
        user: user?.Name || "",
      });
      setItems([]);
      setCurrentItem({ itemId: null, quantity: "" });
      setDeleteIndex(null);
      setvalidated(false);
    } catch (error) {
      toast.error("Failed to submit write-off.");
    }
  };

  // Filter items for custom select
  const filteredItems = itemList.filter((item) =>
    item.ItemName?.toLowerCase().includes(itemSearch.toLowerCase())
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
            className="absolute top-3 right-3 text-gray-500 hover:text-red-500 text-xl"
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
          <h1 className="text-3xl font-bold text-center mb-4">Write-off</h1>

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
                🕒 {entry.serviceDate.split(",")[0]} | 📅{" "}
                <span className="text-blue-700">
                  {entry.serviceDate.split(",")[1]}
                </span>
              </p>
            </div>

            <div className="col-span-full">
              <label className="block text-sm font-medium mb-2">
                Remarks <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                value={entry.remarks}
                onChange={(e) => handleEntryChange("remarks", e.target.value)}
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
                value={itemSearch}
                onChange={(e) => {
                  setItemSearch(e.target.value);
                  setItemDropdownOpen(true);
                }}
                onFocus={() => setItemDropdownOpen(true)}
                onBlur={() => setTimeout(() => setItemDropdownOpen(false), 100)}
                placeholder="Search items..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {itemDropdownOpen && itemSearch && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredItems.map((item, index) => (
                    <div
                      key={item.ItemID || index}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setCurrentItem({ ...currentItem, itemId: item });
                        setItemSearch(item.ItemName);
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
              {itemsLoading && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  Loading...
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
                className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                          className="text-red-600 hover:text-red-800 p-1"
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
            Submit Write-off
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
        <WriteOffList
          reloadTrigger={reloadTrigger}
          selectedBranchId={selectedBranchId}
        />
      </div>
    </>
  );
}
