import { useEffect, useMemo, useState } from "react";
import { NutritionForm } from "./NutritionForm";
import { NutritionList } from "./NutritionList";
import { Button } from "../../components/ui/button";
import { Nutrition } from "@/types/Nutrition";
import { NutritionRequest } from "@/types/NutritionRequest";
import { useDeleteNutrition, useGetNutrition, usePostNutrition, usePutNutrition } from "@/services/hooks/nutritionHook";
import { useUserStore } from "@/store/userStore";
import { CalendarDays, Plus, X } from "lucide-react";

export const NutritionPage = ({ userId }: { userId?: number }) => {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Nutrition | null>(null);
  const [filterDate, setFilterDate] = useState<string>("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { setUserId } = useUserStore();

  console.log("Rendering ActivityPage with userId:", userId);

  const { data: nutritionData } = useGetNutrition(userId || 0);
  const postMutation = usePostNutrition(userId || 0);
  const putMutation = usePutNutrition(userId || 0);
  const deleteMutation = useDeleteNutrition(userId || 0);

  const handleAdd = (nutrition: NutritionRequest) => {
    postMutation.mutate(nutrition);
  };

  const handleEdit = (nutrition: Nutrition) => {
    setEditingEntry(nutrition);
    setAddModalOpen(true);
  };

  const handleUpdate = (nutritionRequest: NutritionRequest) => {
    if (editingEntry) {
      const updated = { ...editingEntry, ...nutritionRequest };
      putMutation.mutate(updated);
      setEditingEntry(null);
    }
  };

  const handleDelete = (nutritionId: number) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      deleteMutation.mutate(nutritionId);
    }
  };

  useEffect(() => {
    if (userId) setUserId(userId);
  }, [userId, setUserId]);

  const filteredEntries = useMemo(() => {
    const all = nutritionData || [];
    if (!filterDate) return all;
    return all.filter((n: Nutrition) => {
      const entryDate = new Date(n.loggedAt).toISOString().split("T")[0];
      return entryDate === filterDate;
    });
  }, [nutritionData, filterDate]);

  return (
    <div className="nutrition-mf w-full h-full flex flex-col overflow-hidden">
      {/* Filter by date on the left, Add Nutrition button on the right */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white gap-2 px-4 py-2 rounded-lg transition-all"
            onClick={() => setShowDatePicker(!showDatePicker)}
          >
            <CalendarDays className="w-4 h-4" />
            {filterDate
              ? new Date(filterDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
              : "Filter by Date"}
          </Button>
          {showDatePicker && (
            <input
              type="date"
              value={filterDate}
              onChange={(e) => {
                setFilterDate(e.target.value);
                setShowDatePicker(false);
              }}
              className="bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          )}
          {filterDate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFilterDate("");
                setShowDatePicker(false);
              }}
              className="text-zinc-400 hover:text-white h-8 w-8 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
        <Button
          className="px-5 py-2.5 rounded-lg shadow-lg shadow-emerald-500/25 transition-all duration-200 gap-2 font-medium hover:shadow-emerald-500/40"
          onClick={() => setAddModalOpen(true)}
        >
          <Plus className="w-4 h-4" />
          Add Nutrition
        </Button>
      </div>

      {/* Nutrition Form Modal */}
      <NutritionForm
        open={addModalOpen}
        onOpenChange={(open) => {
          setAddModalOpen(open);
          if (!open) setEditingEntry(null);
        }}
        onAddNutrition={handleAdd}
        onEditNutrition={handleUpdate}
        nutrition={editingEntry}
      />

      {/* Nutrition List - Scrollable */}
      <div className="flex-1 min-h-0 pr-2" style={{ overflowY: "auto", paddingTop: "1rem" }}>
        <NutritionList
          nutritionEntries={filteredEntries}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};
