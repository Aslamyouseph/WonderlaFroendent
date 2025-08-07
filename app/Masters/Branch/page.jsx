"use client";

import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { FaSearch } from "react-icons/fa";
import Axioscall from "@/app/Service/Axioscall";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
export default function Branch() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const fetchBranches = async () => {
    setLoading(true)
    try {
      const res = await Axioscall("GET", `GetAllBranches`);
      let branchesData = [];
      if (Array.isArray(res.data) && res.data.length > 0) {
        if (res.data[0]?.data && Array.isArray(res.data[0].data)) {
          branchesData = res.data[0].data;
        } else {
          branchesData = res.data;
        }
      } else if (res.data?.data && Array.isArray(res.data.data)) {
        branchesData = res.data.data;
      } else if (Array.isArray(res.data)) {
        branchesData = res.data;
      }
      setBranches(branchesData);
    } catch (error) {
      console.error("Error fetching branches:", error);
      toast.error("Failed to fetch branches.");
      setBranches([]);
    } finally{
      setLoading(false)
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleChangePage = (newPage) => setPage(newPage);

  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const filteredBranches = branches.filter(
    (branch) =>
      (branch.BranchName?.toLowerCase() || "").includes(
        searchQuery.toLowerCase()
      ) ||
      (branch.BranchCode?.toLowerCase() || "").includes(
        searchQuery.toLowerCase()
      )
  );

  const displayedBranches = filteredBranches.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Pagination helpers
  const totalPages = Math.ceil(filteredBranches.length / rowsPerPage);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <WonderlaLoader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f7fa] to-[#ced1d7] p-8 mt-5">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white mb-6 rounded-2xl shadow-lg px-8 py-6">
        <h1 className="text-3xl font-bold mb-1">Branch Management</h1>
      </div>

      {/* Search Bar */}
      <div className="mb-6 rounded-xl shadow-md bg-white px-4 py-3 flex items-center">
        <span className="text-gray-400 mr-2">
          <FaSearch />
        </span>
        <input
          type="text"
          className="flex-1 outline-none border-none bg-transparent text-gray-700 placeholder-gray-400"
          placeholder="Search by Branch Name..."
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
                Branch Code
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Branch Name
              </th>
            </tr>
          </thead>
          <tbody>
            {displayedBranches.map((branch, index) => (
              <tr
                key={branch.BranchID || index}
                className="hover:bg-[#f5f7fa] transition-colors"
              >
                <td className="py-2 px-4">{page * rowsPerPage + index + 1}</td>
                <td className="py-2 px-4">{branch.BranchCode}</td>
                <td className="py-2 px-4">{branch.BranchName}</td>
              </tr>
            ))}
            {displayedBranches.length === 0 && (
              <tr>
                <td colSpan={3} className="py-4 px-4 text-center text-gray-400">
                  No branches found.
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
              onClick={() => handleChangePage(0)}
              disabled={page === 0}
              aria-label="First Page"
            >
              {"<<"}
            </button>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => handleChangePage(page - 1)}
              disabled={page === 0}
              aria-label="Previous Page"
            >
              {"<"}
            </button>
            <span className="text-sm text-gray-600">
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </span>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => handleChangePage(page + 1)}
              disabled={page >= totalPages - 1}
              aria-label="Next Page"
            >
              {">"}
            </button>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => handleChangePage(totalPages - 1)}
              disabled={page >= totalPages - 1}
              aria-label="Last Page"
            >
              {">>"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
