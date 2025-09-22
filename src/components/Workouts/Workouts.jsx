import React, { useEffect, useState } from "react";
import Card from "../Card";
import axios from "axios";
import WorkoutExercises from "../WorkoutExercises/WorkoutExercises";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", isShared: false });
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const API_URL = "http://localhost:8080/api";
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchWorkouts();
  }, []);

  async function fetchWorkouts() {
    try {
      const res = await axios.get(`${API_URL}/workouts?sort=name`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkouts(res.data);
    } catch (err) {
      console.error("Error fetching workouts:", err);
      toast.error("Failed to load workouts");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        isShared: Boolean(form.isShared),
      };

      if (editingWorkout) {
        await axios.put(`${API_URL}/workouts/${editingWorkout.id}`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        toast.success("Workout updated successfully");
        setEditingWorkout(null);
      } else {
        await axios.post(`${API_URL}/workouts`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        toast.success("Workout created successfully");
      }

      setForm({ name: "", description: "", isShared: false });
      setShowForm(false);
      fetchWorkouts();
    } catch (err) {
      console.error("Error saving workout:", err);
      toast.error("Failed to save workout");
    }
  }

  function handleEdit(workout) {
    setEditingWorkout(workout);
    setForm({
      name: workout.name,
      description: workout.description || "",
      isShared: workout.isShared,
    });
    setShowForm(true);
  }

  function confirmDelete(workout) {
    toast.info(
      <div>
        <p className="mb-2">Delete workout "{workout.name}"?</p>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await axios.delete(`${API_URL}/workouts/${workout.id}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                toast.success("Workout deleted successfully");
                if (selectedWorkout?.id === workout.id) setSelectedWorkout(null);
                fetchWorkouts();
              } catch (err) {
                console.error("Error deleting workout:", err);
                toast.error("Failed to delete workout");
              } finally {
                toast.dismiss();
              }
            }}
          >
            Yes, delete
          </button>
          <button
            className="px-3 py-1 bg-gray-300 rounded"
            onClick={() => toast.dismiss()}
          >
            Cancel
          </button>
        </div>
      </div>,
      { autoClose: false }
    );
  }

  // Recommended Workouts (static list with images)
  const recommended = [
    {
      id: 1,
      title: "Morning Cardio Boost",
      desc: "Kickstart your day with 20 mins of HIIT cardio.",
      img: "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 2,
      title: "Strength & Power",
      desc: "Build muscle with focused strength training.",
      img: "https://images.unsplash.com/photo-1605296867304-46d5465a13f1?w=800&auto=format&fit=crop",
    },
    {
      id: 3,
      title: "Yoga Flow",
      desc: "Relax and stretch with calming yoga poses.",
      img: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5OjcBCgoKDQwNGg8PGjclHyU3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3N//AABEIAJQA4gMBIgACEQEDEQH/xAAcAAACAgMBAQAAAAAAAAAAAAAAAQIFAwQGBwj/xAA+EAABAwIEBAIHBQYGAwAAAAABAAIDBBEFBhIhEzFBUWFxFCIyUlOBkQcjkqHBM0JiorHRFTRDcoLwFiRE/8QAGQEBAQEBAQEAAAAAAAAAAAAAAAEDBAIF/8QAIBEBAQACAgICAwAAAAAAAAAAAAECEQMSIUEEMRMUIv/aAAwDAQACEQMRAD8A9PaFkASAUgs2hgKQCAnZEMBOyQTVDATSCkgSk32h5pKTfaHmgzSrAVnlG6wEKgAQkpBAJoQgYQgBCAshNCgAE7IGyaAHJMBCYQKyVlJFkEbKJCmQkQgx6UKdk0FcFOyiFMKAU0kwqBMc0JpoCYSTAVApN9oeaSk32h5oM0ywLNNzWElAJ2UbpoGhF0XQSQoqSAQEBOygaajZSQAUrKN1K6AQhO2yCJSKkhBFCaEFcm1JMKCaAhNWBhSUQpKgTCSEDUme0PNRTb7Q80Gebmtc81sT81rnmiQlJRTJtYnl3RXFZ2z1DgNS3D6MxPrXC73PuRHfpYdVWYH9oFVHVRRYwGSxSGwfHHZw8dtiuAzQ9suNVs0kmt7pXeqHgNO5turDD4XVsVK6eNkUsYAjMT3bi29wsMsrt048eNx8vdoZY5omSxODo3i7XDkQsq5/J1Q2XBxHxWvfE8gtB3AO4v57q/C3n057NVIWTuohMc0RJMKKYUDQjqmroCYQlZNBpFPohQRQmhBWtU1Fql0UDTUQpKwNNJNUCaSaBps9oeaimz2h5oM9RzWqea2Z/aWs7miAFRmjE0L4nk6XtLDbsVr1lfSUERlramKBg/ekeAuGxf7SxpmbgVIJHwSsbK6ouPUcbB4A5i+29rJPN0Xcm3nuc8NbljETh0koncyJr43Nbp1Dp5cljyxj7HF0VVDbSNUcmsuId81gzliNRj2N1dRXtZxYpHwFrG2AaxxDfysp5Wo4GwmQtdrJFr9Fllqb26sJlZK9zyhhzaPC46jiFz6uNkhHui2wV+CvPss52a3Th1bTi0NT6JFJEbeoItepwPZoN/JdnhOK0OL0cdZh1Q2aF4v2I8CDuCtNakc3bdqwCkFjCkFRNASCEEgd01EKSARdCEQ0imOSFFJCEIK4KQUVIIGmki6qGFJQBUggaEFNAlJntDzUU2H1h5oM9R7RWhWTej0009r8NhfbvYXW7UH1lXYk3XQVTe8Lx+RRY8MqKifFcTmqKuV0krnEkk8vAdgtqmw9pxGGIOt6XBPA8+Bjc4H5Oa0/JV9I8w1jtW7SVtvnlpMXNdv6PBRSyR35cVw4bR9Xg/Jc/HL+Xy6ufU4LpXVVB/iVVBiVOdMeIRiYt7PHqyDzBAPkR3Tp4zhj5Y5JQdHsgdVhwevbFhIpSPvOOXwE8tY2c3/k23zaFipdWL1szYvuom3dUVDuUDOpPj4LXl4rc/DD43yJOL+vTepnyU+A4hWuN55m6m+DZZRHf8DXhbuX6upp9ElHM+F4sAY3WXO12LRzQYrHGwsgqGQR0jL/ALNsT2lg+bS6/irnLEM4YzWpz7x1pfi6yuVe4ZYxGTEsJZLOQZmEseRtfx+itgVzeRmObhcz3C2qaw8gB/ddGvWN3HnKatjKCi6gCmF6eU7qQURyTQMJpBCB3SKaRQF0IuhQVwKkFEKQQNCEKoAFIFJAQSujokbIvsgV1z1bnrLOG4gaKrxRgmY6zxHFJIGHs5zWkD6rU+1TEKvDckVs1E90cjnxxukabFrHOANj07fNfPLJSJOao+soa2lxCnZU0NRFUQPF2yRPDmn5hQcA64O7SLHyXzjlvMuJZfqvSMOqCGk3lhcLskHiP15r3DKmbsNzRT6qR4jqowDNSuPrs8R3HilivI8bpZKCungeLPhlLD8itbMAmOX2ytc7Q17dXiOn5rt/tUw9sFTBiI2bORG//e3l+X9FzNbPHWZYrafRZ3AcWaerhuFz3xySuqf3w2OLow2ooHwudYg6vmsT8SrnwmmqKypkY3/TfKS3zt181r0cnAkBvse6lWPGu7eR32Xb6fGksysn1WSm/wDYrYYh7OrUfkF6XgUJY1gHZefZcjBklnff1BZq9Iyk2SurIKe37U6T4DqfoCuPlvbPT63Bj04tvTstMMeDQBw3cS7zuVtYpilDg9G+sxSqjpqZnOSQ8/ADmT4DdVGa804TlDDWvrH+vptT0rD68tuw6DuV8+5izLimaq30zFJQWA/cwM2jiH8I/UraTwwt3dvXnfa/hLqzhU+HVkkF/wBsS1pI76ef1Xc4NjNBjdGKrDahs0d7OFrOYexB3BXy/QDTLvyXsP2N08rTiVQNXAIjYCeRfuf6H8160PUApgrGD2UgvImgqKkgaRQiyISSkhTS7VrSphQBUggkhIKSqBCAmgSaEdUGriVDBidBUUNWwPgnjLHgi+xXzHmjAqzLOMz4dWA3Z60cg5SsPJw/7zX1MuWz/k+HN2FcJhZHiENzSzuHI9Wu/hP5GxVg+dYJSSCDuk6oqKKpirqGZ8E8TrtfG6zmHwPZZMWw2vwPEH0OKU0lNUs9pj+o7g8iPELX16m26Feh1tf9otZjuX2YTjFNHJOyZkkdXGdNy3YhzfFpduDz6LbweTW3h3G686cwxv25X2XXZfrz6PG8m+k6SsOXH234MteK5ir4kM8sWokRvc0bdjZYRM8WuQR2VlmSnkgxWdwaeFI7Wx1tjdVJ1W3W0u45rhqusyzCJIIxy1Ek/VdLX5hqcqQMq8PZEalwdGx0guGXHtW72VVkildLTROcCGAE+e6pM6VprcWFLDuyn9Xzcea55N8jsyuuFV1dbW4zXPq8RqZKmZ3tySG5Ph4DwW1G07BY6aDhNt1VvhOGVOIVcVPRwSTTyGzGMFyV0uVu5YwabF8Sgo6Zt5ZnWFxs0dSfABfQ+B4VT4LhcNBSC0cQ3d1e483HxKoMi5SblykMk5ZJXyi0j27iNvut/U9V1lrqUTBUgVBoUl5ExbqmLdFBSQSTSB2UldJskIshVFcGjuFINHgqZtbJ8Zv5LM2sl+KPosu8a9atg0I0juFWtq5fij6KfpEp/wBQK9k6rHSjSO4VcJ5fiKRnm+IFex1WGkdwjSO4Vdx5viD6KXHm98J2NN/R5IY0ahuOar+PN7wU455tbbu6p2NNfN2WcLzPQPo8ThBIH3UzBZ8Luhaf06r5qzVlvEcrYm6ixBupp3hnaLMmb3H6jovp2pkn1k67DmqLMuDQZjwuTD8RAcw7xvt60bujgVeydXzE92oqzy7OWVwp3bxyXcPMBY8wYLXYBiT6DEY9Mjd2vHsyN6EFalJK6CZj77NO58Dsf6q2bhjdZPQKKSCpw6pZwjLNxGnh6Rs2+91Qx4ZBFjFRG6k9Z1VaCJwOnQd9h5WWagm4tVBNBVcCoa8GGbcx7dH9vNWeCukdG5sEJbVOfI6RxFmw3ffTF3PisNal8uvxbPC9r5aPBMIfX6NLQAzhtHJ3K31XlUbOPM6SQnXI4u+ZXoWZ5YZMGlpIh/8AQ1rgTc6m7k+Pn4riZGkyQ0sDTJUPkaGMaLkm4sPn2WvFjrHbDny/rSwwXDKzEq6PD6WF800nsADe3W/gO6+g8nZRpcs0OlumSskH389uZ90dmj81TZAyz/45hxmqS12KVQBqJAPZHSNp7D8yus48nxD9Fbmz1W+2MdSsjWAKuFRJ75+imJ5LftD9E7Q1VhoClpF1XCZ/xCpCZ3xHJ2idasNAUgwKvE7vfcpCZ3xHJ2h1rf0BMNC0eM74jkcV3xHK9onWt7QO6FocZ3xChO0OtcS2Ft9mtus7I3crBa7J2nm5ZGzR91zbdWmw1j+jW/VZBG/s36rXbPGPFT9IjTtDrWy2M/w/VPRbew/EtX0hn/Snx2Kdjq2CL8m/zJgPPIfzLW47ApCoaN7p2h1bIjf4fiU4ozrBLnWv7y1hWR9isNYYq6AwGaWEOIu6J1iAvUziXGqPPGYKyn4dPlypY6pbIeO6QamhtjsPG9lxT8x52jH+Zpz29S67mXLWHR7MrKof8h/ZaNRgdDG0llXU38S3+y1/LxT7Zfj5L9POcer8xY/A2nxWCGcMddjxFZ7PI36qk/wGusQ2kluvQpqWZkhDJnEdCQFEU9SfW4xT9jiifr8tcDTYfjNE9zqenqW6mlri3bUCLEHzW/hTcbpnOjNJNpc5pa97buaG/u3vey7NlLUGwMxspx0c5N/SnjfkLf2Xn9jh9tJwc0+nLVVJitZM6aoheN/VaAAGjsB0WXAo67Aq30yipIXVW+madmtzL89PZdWaSZjHffvd52WsaaZzrGd438FpPlcWtaZZfG5bd7bVPmvNZeHF1GfB7CAuny/meoma+PG3QRSlw4bor6SLcj2N1U4fg0MrAZa6o1dgGj9FYDL1IR/nqn+X+y85c3Hks4uTH7dW2VzwHN0lp5EP5qWt/h+JUWE4ezDpyW1s8kZH7OQjT+QVzxou4KxuU9NZL7ZQ556N/Ep+v3b+JYBNH0UxNH2KdoarLeTu38SLyHqPk5Y+LH2KfEZ0anaGqy+v7x+qLydysettvZSL2dimzTLd/vFCwcRnZ30Qr2OrlGBTQhZNYm0XUg0IQgyNaFLSE0IBrQSsgY3shCRanw29kRsbxW7IQiFWgN5NC52vkcA61ghClXFzs8zw7n1UW1MvvIQsq2htnkcRcqUUz/WF/wB5CF4e21JK8QnfqtNr3FwNyhC9R5yX2GzPs0X2V9C8kboQtWLbjGrmtpjG25IQrHmsrWN7J6R2Qheo807AclJCFUBUSUIVEEIQiP/Z",
    },
    {
      id: 4,
      title: "Full Body Burn",
      desc: "Engage all muscle groups with circuit training.",
      img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 5,
      title: "Core Crusher",
      desc: "Strengthen your abs and improve stability.",
      img: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 6,
      title: "Evening Stretch",
      desc: "Unwind with gentle stretches and flexibility work.",
      img: "https://media.istockphoto.com/id/955690492/photo/a-beautiful-woman-is-waking-up-and-stretching-in-bed-in-a-swedish-style-apartment-bedroom.jpg?s=612x612&w=0&k=20&c=BW0uKn5aAL3rRR9CYUAA2WDcxtLyPVEh1FIOolUrudE=",
 
    },
  ];

  return (
    <div className="p-6 min-h-screen transition-colors duration-500">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Add Workout Button */}
      {!showForm && (
        <button
          className="btn dark:btn-outline mb-4"
          onClick={() => {
            setShowForm(true);
            setEditingWorkout(null);
          }}
        >
          Add Workout
        </button>
      )}

      {/* Workout Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card title={editingWorkout ? "Edit Workout" : "Log Workout"}>
            <form className="grid gap-4" onSubmit={handleSubmit}>
              <div>
                <label className="label">Workout Name</label>
                <input
                  className="input focus:ring-2 focus:ring-blue-400 transition-all duration-300"
                  type="text"
                  placeholder="e.g., Cardio Blast"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  className="input resize-none focus:ring-2 focus:ring-blue-400 transition-all duration-300"
                  placeholder="Workout description..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isShared}
                  onChange={(e) => setForm({ ...form, isShared: e.target.checked })}
                />
                <span className="text-gray-700 dark:text-gray-300">
                  Shared Workout?
                </span>
              </div>
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn mt-2"
                >
                  {editingWorkout ? "Update Workout" : "Save Workout"}
                </motion.button>
                <button
                  type="button"
                  className="btn-outline mt-2"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      {/* Workouts Grid */}
   {/* Workouts Grid */}
<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
  {workouts.map((w) => (
    <motion.div
      key={w.id}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      className="card cursor-pointer transition-all duration-300"
      onClick={() => setSelectedWorkout(w)}
    >
      <h3 className="text-xl font-bold mb-2 text-primaryDark dark:text-white">
        {w.name}
      </h3>
      {w.description && (
        <p className="text-gray-600 dark:text-slate-300 mb-4">
          {w.description}
        </p>
      )}
      <div className="flex justify-end gap-2 mt-auto">
        <button
          className="btn-outline"
          onClick={(e) => {
            e.stopPropagation();
            handleEdit(w);
          }}
        >
          Edit
        </button>
        <button
          className="btn  hover:opacity-90"
          onClick={(e) => {
            e.stopPropagation();
            confirmDelete(w);
          }}
        >
          Delete
        </button>
      </div>
    </motion.div>
  ))}
</div>


      {/* Selected Workout */}
      {selectedWorkout && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-6"
        >
          <div title={`Exercises for ${selectedWorkout.name}`}>
            <WorkoutExercises workoutId={selectedWorkout.id} />
          </div>
        </motion.div>
      )}

      {/* Recommended Workouts */}
            {/* Recommended Workouts */}
      <h2 className="text-2xl font-bold mt-10 mb-6 text-primaryDark dark:text-slate-100">
        Recommended Workouts
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommended.map((r) => (
          <motion.div
            key={r.id}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="card overflow-hidden"
          >
            <img
              src={r.img}
              alt={r.title}
              className="w-full h-48 object-cover rounded-xl"
            />
            <div className="mt-4">
              <h3 className="text-lg font-semibold text-primaryDark dark:text-slate-100">
                {r.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-slate-300">
                {r.desc}
              </p>
              <button
                onClick={() => {
                  setForm({ name: r.title, description: r.desc });
                  setShowForm(true);
                  toast.info("Added to form, click Add to save.");
                }}
                className="mt-3 btn dark:btn-outline"
              >
                Add to My Workouts
              </button>
            </div>
          </motion.div>
        ))}
      </div>


      {/* Motivational Quote Section */}
      {/* <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mt-12 p-6 card text-center"
      >
        <h2 className="text-xl font-semibold text-primaryDark dark:text-slate-100 mb-4">
          💡 Motivation of the Day
        </h2>
        <p className="italic text-gray-700 dark:text-slate-300">
          "Push yourself, because no one else is going to do it for you."
        </p>
      </motion.div> */}

    </div>
  );
}
