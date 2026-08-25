"use client";

import { useEffect, useState } from "react";

export default function DriversAdminPage() {
  const [drivers, setDrivers] = useState([]);
  const [busyId, setBusyId] = useState(null);

  function authHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem("authToken")}` };
  }

  async function loadDrivers() {
    const res = await fetch("/api/admin/drivers", { headers: authHeaders() });
    const data = await res.json();
    setDrivers(data);
  }

  useEffect(() => {
    loadDrivers();
  }, []);

  async function approveDriver(id) {
    if (busyId) return; // an action is already in flight
    setBusyId(id);
    try {
      await fetch(`/api/admin/drivers/${id}/approve`, { method: "PATCH", headers: authHeaders() });
      await loadDrivers();
    } finally {
      setBusyId(null);
    }
  }

  async function rejectDriver(id) {
    if (busyId) return; // an action is already in flight
    setBusyId(id);
    try {
      await fetch(`/api/admin/drivers/${id}/reject`, { method: "PATCH", headers: authHeaders() });
      await loadDrivers();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-semibold mb-6">Driver Management</h1>

      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 rounded">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 border">Driver ID</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Email</th>
              <th className="p-3 border">License</th>
              <th className="p-3 border">Vehicle Model</th>
              <th className="p-3 border">Vehicle Plate</th>
              <th className="p-3 border">Approved</th>
              <th className="p-3 border">Actions</th>
            </tr>
          </thead>

          <tbody>
            {drivers.map((d) => (
              <tr key={d.id} className="text-center">
                <td className="p-3 border">{d.id}</td>
                <td className="p-3 border">{d.user?.name}</td>
                <td className="p-3 border">{d.user?.email}</td>
                <td className="p-3 border">{d.licenseNo}</td>
                <td className="p-3 border">{d.vehicleModel || "-"}</td>
                <td className="p-3 border">{d.vehiclePlate || "-"}</td>

                <td className="p-3 border">
                  {d.approved ? (
                    <span className="text-green-600 font-semibold">Yes</span>
                  ) : (
                    <span className="text-red-600 font-semibold">No</span>
                  )}
                </td>

                <td className="p-3 border space-x-2">
                  {!d.approved && (
                    <button
                      onClick={() => approveDriver(d.id)}
                      disabled={busyId === d.id}
                      className="px-4 py-2 bg-green-600 text-white rounded disabled:opacity-60"
                    >
                      {busyId === d.id ? "..." : "Approve"}
                    </button>
                  )}

                  {d.approved && (
                    <button
                      onClick={() => rejectDriver(d.id)}
                      disabled={busyId === d.id}
                      className="px-4 py-2 bg-yellow-500 text-white rounded disabled:opacity-60"
                    >
                      {busyId === d.id ? "..." : "Reject"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
