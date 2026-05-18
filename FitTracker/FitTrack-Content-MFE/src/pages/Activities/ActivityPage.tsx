import { useEffect, useMemo, useState } from "react";
import { ActivityForm } from "./ActivityForm";
import { ActivityList } from "./ActivityList";
import { Button } from "../../components/ui/button";
import { Activity } from "@/types/Activity";
import { useDeleteActivity, useGetActivities, usePostActivities, usePutActivities } from "@/services/hooks/activitiesHook";
import { ActivityRequest } from "@/types/ActivityRequest";
import { useUserStore } from "@/store/userStore";
import { CalendarDays, Plus, X } from "lucide-react";


export const ActivityPage = ({ userId }: { userId?: number }) => {

  const [activities, setActivities] = useState<Activity[]>([]);
  const [addActivityModalOpen, setAddActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [filterDate, setFilterDate] = useState<string>("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const {setUserId} = useUserStore();

  console.log("Rendering ActivityPage with userId:", userId);

  const {data: activitiesData} = useGetActivities(userId || 0);
  const postActivityMutation = usePostActivities(userId || 0);
  const putActivityMutation = usePutActivities(userId || 0);
  const deleteActivityMutation = useDeleteActivity(userId || 0);

  const handleAddActivity = (activity: ActivityRequest) => {
    postActivityMutation.mutate(activity);
    setActivities((prev: any) => [...prev, {
      id: Math.floor(Math.random() * 100000), // Temporary ID generation
      userId: userId || 0,
      type: activity.type,
      duration: activity.duration,
      caloriesBurned: "0", // Placeholder, ideally should come from backend,
      startTime: activity.startTime,
      metadata: activity.metadata || '',
    }]);
  };

  const handleEdit = (activity: Activity) => {
    setEditingActivity(activity);
    setAddActivityModalOpen(true);
  };

  const handleUpdateActivity = (activityRequest: ActivityRequest) => {
    if (editingActivity) {
      const updatedActivity = { ...editingActivity, ...activityRequest };
      putActivityMutation.mutate(updatedActivity);
      setEditingActivity(null);
    }
  };

  const handleDelete = (activityId: number) => {
    console.log('Delete activity:', activityId);
    if (confirm('Are you sure you want to delete this activity?')) {
      setActivities(activities.filter(a => a.id !== activityId));
      deleteActivityMutation.mutate(activityId);
    }
  };

  useEffect(() => {
    if (userId)
      setUserId(userId);
  }, [userId, setUserId]);

  const filteredActivities = useMemo(() => {
    const allActivities = activitiesData || [];
    if (!filterDate) return allActivities;
    return allActivities.filter((a: Activity) => {
      const activityDate = new Date(a.startTime).toISOString().split("T")[0];
      return activityDate === filterDate;
    });
  }, [activitiesData, filterDate]);

  return (
    <div className="activity-mf w-full h-full flex flex-col overflow-hidden">
      {/* Filter by date on the left, Add Activity button on the right */}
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
          onClick={() => setAddActivityModalOpen(true)}
        >
          <Plus className="w-4 h-4" />
          Add Activity
        </Button>
      </div>

      {/* Activity Form Modal */}
      <ActivityForm
        open={addActivityModalOpen}
        onOpenChange={(open) => {
          setAddActivityModalOpen(open);
          if (!open) setEditingActivity(null);
        }}
        onAddActivity={handleAddActivity}
        onEditActivity={handleUpdateActivity}
        activity={editingActivity}
      />

      {/* Activity List - Scrollable */}
      <div className="flex-1 min-h-0 pr-2" style={{overflowY: "auto", paddingTop: "1rem"}}>
        <ActivityList
          activities={filteredActivities}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
    )
}