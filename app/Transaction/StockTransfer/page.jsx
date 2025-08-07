"use client";
import React, { useState, useEffect, useContext } from "react";
import { FaTrash } from "react-icons/fa";
import { UserContext } from "../../context/UserContext";
import StockTransferEntryList from "./components/StockTransferEntryList";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import Axioscall from "@/app/Service/Axioscall";
import { toast } from "react-hot-toast";
export default function StockTransferForm() {
  const { branches, selectedBranch, selectedLocation, user } =
    useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchName = selectedBranchObj ? selectedBranchObj.name : "";
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;
  const selectedLocationId = selectedLocation
    ? selectedLocation.LocationId
    : null;
  //selectedLocation?.LocationId

  // Refactored state
  const [remarks, setRemarks] = useState("");
  const [toLocation, setToLocation] = useState(null);
  const [locationList, setLocationList] = useState([]);
  const [currentItem, setCurrentItem] = useState({
    itemId: null,
    quantity: "",
  });
  const [availableQuantity, setAvailableQuantity] = useState(null);
  const [items, setItems] = useState([]);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [isRemarksModalOpen, setIsRemarksModalOpen] = useState(false);
  const [itemList, setItemList] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  // For custom select search
  const [toLocationSearch, setToLocationSearch] = useState("");
  const [toLocationDropdownOpen, setToLocationDropdownOpen] = useState(false);
  const [itemSearch, setItemSearch] = useState("");
  const [itemDropdownOpen, setItemDropdownOpen] = useState(false);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [validated, setvalidated] = useState(false); //for validation
  const { isValid } = useContext(UserContext); // for validation

  console.log("📍 Selected Location:", selectedLocation?.LocationType);


  


 


  useEffect(() => {
    const fetchAvailableQuantity = async () => {
      if (currentItem.itemId?.ID) {
        try {
          const res = await Axioscall(
            "GET",
            `GetAllExistingQuantityInStock?ItemID=${currentItem.itemId.ID}`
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

  // Fetch locations for selected branch
  useEffect(() => {
    if (!selectedBranchObj?.id) return;
    Axioscall("GET", `GetAllLocation`, {
      params: { BranchID: selectedBranchObj.id },
    })
      .then((res) => {
        const allLocations = res.data?.data || [];
        // Filter locations by selected branch and remove inactive
        const filteredLocations = allLocations.filter(
          (loc) =>
            String(loc.BranchID) === String(selectedBranchObj.id) &&
            loc.Status !== 2
        );
        setLocationList(filteredLocations);
      })
      .catch((error) => {
        setLocationList([]);
        toast(error?.response?.data?.message || "Failed to load locations");
      });
  }, [selectedBranchObj]);

  // // Fetch items for selected branch
  // useEffect(() => {
  //   const fetchItems = async () => {
  //     if (!selectedBranchObj?.id) {
  //       setLoading(false);
  //       return;
  //     }
  //     setItemsLoading(true);
  //     setLoading(true);
  //     try {
  //       const branchId = selectedBranchObj.id;
  //       const res = await Axioscall("GET",`GetAllItem`);
  //       if (res.data && res.data.data && Array.isArray(res.data.data)) {
  //         // Filter items by branch on the frontend using string comparison
  //         const filteredItems = res.data.data.filter(
  //           (item) => String(item.BranchID) === String(branchId)
  //         );
  //         setItemList(filteredItems);
  //       } else {
  //         setItemList([]);
  //       }
  //     } catch (error) {
  //       setItemList([]);
  //       toast(error?.response?.data?.message || "Failed to load items");
  //     } finally {
  //       setItemsLoading(false);
  //       setLoading(false);
  //     }
  //   };
  //   fetchItems();
  // }, [selectedBranchObj, branches]);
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
              ID: item.ItemID,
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

  // Find the full object for the selected 'From Location' using LocationId
  const fromLocationObj = locationList.find(
    (loc) => loc.ID === selectedLocation?.LocationId
  );
  console.log("fromLocationObj:", fromLocationObj);



  const handleAddItem = () => {
    if (!currentItem.itemId || !currentItem.quantity) return;
    setItems((prev) => [
      ...prev,
      {
        itemId: currentItem.itemId.ID,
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
    const updatedItems = items.filter((_, i) => i !== deleteIndex);
    setItems(updatedItems);
    setDeleteIndex(null);
  };

  const handleCancelDelete = () => {
    setDeleteIndex(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Find the FromLocationId from selectedLocation
    let fromLocationId = null;

    if (selectedLocation) {
      // Try to match selectedLocation to locationList by name
      const found = locationList.find(
        (loc) =>
          loc.LocationName === selectedLocation ||
          loc.Name === selectedLocation ||
          loc.name === selectedLocation
      );
      fromLocationId = found?.ID || found?.id || null;
    }
    const payload = {
      TransferReturnId: 0, 
      ID: 0,
      ToLocationId: toLocation?.ID || toLocation?.id,
      FromLocationId: selectedLocation?.LocationId,
      Remarks: remarks,
      TransferDate: new Date().toISOString(),
      UserID: user?.ID,
      BranchID: selectedBranchObj?.id,
      Type:  selectedLocation?.LocationType === 1
    ? 1
    : selectedLocation?.LocationType === 2
    ? 2
    : null,
      Items: items.map((item) => ({
        Quantity: parseInt(item.quantity, 10) || 0,
        ItemID: item.itemId,
      })),
    };
    console.log("Transfer payload:", payload);
    try {
      await Axioscall("POST", `InsertTransferEntry`, payload);
      console.log(payload, "payload payload");

      toast.success("Stock Transfer Submitted!");
      // Reset form
      setRemarks("");
      setToLocation(null);
      setCurrentItem({ itemId: null, quantity: "" });
      setItems([]);
      setIsRemarksModalOpen(false);
      setToLocationSearch("");
      setItemSearch("");
      // Trigger reload of the table
      setReloadTrigger((prev) => prev + 1);
      setvalidated(false);
    } catch (error) {
      toast(
        error?.response?.data?.message || "Failed to submit stock transfer"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Filter locations and items for custom select
  let filteredToLocations = locationList;
  if (selectedLocation?.LocationType === 1) {
    filteredToLocations = filteredToLocations.filter((loc) => loc.Type === 2);
  } else if (selectedLocation?.LocationType === 2) {
    filteredToLocations = filteredToLocations.filter((loc) => loc.Type === 1);
  }
  filteredToLocations = filteredToLocations.filter(
    (loc) =>
      loc.ID !== selectedLocation?.LocationId &&
      (loc.LocationName || loc.Name || loc.name)
        ?.toLowerCase()
        .includes(toLocationSearch.toLowerCase())
  );
  const filteredItems = itemList.filter((item) =>
    item.ItemName?.toLowerCase().includes(itemSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <WonderlaLoader />
      </div>
    );
  }
  if (!selectedLocation) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="text-xl font-bold text-red-600">
          You have no access
        </span>
      </div>
    );
  }

  if(selectedLocation?.LocationType ===2){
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
          <h1 className="text-3xl font-bold text-center mb-4">
            Stock Transfer
          </h1>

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
                  {selectedLocation?.LocationName || ""}
                </span>
              </p>
            </div>
            <div>
              <p className="text-lg font-bold">
                🕒{" "}
                {new Date().toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })}
                |{" "}
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
                📅
              </p>
            </div>
          </div>

          {/* From Location and To Location side by side, equal width */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                From Location
              </label>
              <input
                type="text"
                value={selectedLocation?.LocationName || ""}
                readOnly
                className="w-full rounded-md bg-gray-100 border border-gray-200 px-3 py-2"
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-medium mb-2">
                To Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={toLocationSearch}
                onChange={(e) => {
                  setToLocationSearch(e.target.value);
                  setToLocationDropdownOpen(true);
                }}
                onFocus={() => setToLocationDropdownOpen(true)}
                onBlur={() =>
                  setTimeout(() => setToLocationDropdownOpen(false), 100)
                }
                placeholder="Search locations..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              {validated && !toLocationSearch && (
                <p className="text-red-500 text-sm mt-1">
                  Please select the location
                </p>
              )}
              {toLocationDropdownOpen && toLocationSearch && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredToLocations.map((loc, index) => (
                    <div
                      key={index}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setToLocation(loc);
                        setToLocationSearch(
                          loc.LocationName || loc.Name || loc.name
                        );
                        setToLocationDropdownOpen(false);
                      }}
                    >
                      {loc.LocationName || loc.Name || loc.name}
                    </div>
                  ))}
                  {filteredToLocations.length === 0 && (
                    <div className="px-3 py-2 text-gray-500">
                      No locations found
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <hr className="my-6 border-gray-300" />

          <h2 className="text-xl font-bold mb-4">Add Item</h2>

          <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
            <div className="sm:col-span-3 relative">
              <label className="block text-sm font-medium mb-2">
                Select Item
              </label>
              <input
                type="text"
                value={itemSearch}
                onChange={(e) => {
                  setItemSearch(e.target.value);
                  setCurrentItem({ ...currentItem, itemId: null });
                  setItemDropdownOpen(true);
                }}
                onFocus={() => {
                  setItemSearch(
                    currentItem.itemId ? currentItem.itemId.ItemName : ""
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
                        key={item.ID || index}
                        className={`px-3 py-2 hover:bg-blue-100 cursor-pointer ${
                          currentItem.itemId &&
                          currentItem.itemId.ID === item.ID
                            ? "bg-blue-50"
                            : ""
                        }`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setCurrentItem({ ...currentItem, itemId: item });
                          setItemSearch(item.ItemName);
                          setItemDropdownOpen(false);
                        }}
                      >
                        {item.ItemName}
                      </div>
                    ))
                  ) : (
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
                className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {validated && items.length === 0 && (
                <p className="text-red-500 text-sm mb-4">
                  one item must be added.
                </p>
              )}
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

          <div className="flex justify-between gap-4 mt-4">
            <button
              type="button"
              onClick={() => setIsRemarksModalOpen(true)}
              className="flex-1 border border-blue-600 text-blue-700 font-bold text-lg rounded-lg py-3 transition-colors hover:bg-blue-50 cursor-pointer"
            >
              {remarks ? "Edit Remarks" : "Add Remarks"}
            </button>
            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className={`flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-lg py-3 transition-colors cursor-pointer 
                    ${
                      submitting || items.length === 0
                        ? "bg-gray-400 opacity-50 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-700 text-white"
                    }`}
            >
              {submitting ? "Submitting..." : "Submit Transfer Entry"}
            </button>
          </div>
        </div>
      </form>

      {/* Delete Item Confirmation Dialog */}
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

      {/* Remarks Modal */}
      {isRemarksModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">
              {remarks ? "Edit Remarks" : "Add Remarks"}
            </h3>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
            />
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsRemarksModalOpen(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => setIsRemarksModalOpen(false)}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="p-4 md:p-8 bg-gray-50 shadow-lg mt-2">
        <StockTransferEntryList
          reloadTrigger={reloadTrigger}
          selectedBranchId={selectedBranchId}
          selectedLocationId={selectedLocationId}
        />
      </div>
    </>
  );
}
