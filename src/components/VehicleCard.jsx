import { VEHICLE } from '../data/inspectionItems';
import { Truck } from 'lucide-react';

export default function VehicleCard({ mileage, onMileageChange }) {
  return (
    <div className="bg-gradient-to-br from-red-700 to-red-900 rounded-2xl p-5 text-white shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-red-200 text-xs font-semibold uppercase tracking-widest mb-1">
            {VEHICLE.year} • {VEHICLE.trim}
          </p>
          <h2 className="text-2xl font-bold leading-tight">
            {VEHICLE.make} {VEHICLE.model}
          </h2>
          <p className="text-red-200 text-sm mt-1">{VEHICLE.engine}</p>
        </div>
        <Truck className="text-red-300 opacity-70" size={40} />
      </div>

      {onMileageChange !== undefined && (
        <div className="mt-4 pt-4 border-t border-red-600">
          <label className="block text-red-200 text-xs font-semibold uppercase tracking-wider mb-1.5">
            Current Mileage
          </label>
          <input
            type="number"
            placeholder="e.g. 48500"
            value={mileage}
            onChange={(e) => onMileageChange(e.target.value)}
            className="w-full bg-red-800/60 border border-red-500 rounded-lg px-3 py-2 text-white placeholder-red-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
          />
        </div>
      )}
    </div>
  );
}
