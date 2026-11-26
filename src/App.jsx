import React, { useEffect, useState } from "react";

function App() {
  // run on every render : 1. (no dependency array)
  useEffect(() => {
    console.log("Effect Run");
  });

  // run after the component mounts: 2. (empty dependency array)
  // eg:1
  useEffect(() => {
    console.log("browser loaded");
  }, []);

  // eg:2 window resizes  
  useEffect(() => {
    const handleResize = () => {
      console.log(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // eg: 3 online and offline status
  useEffect(() => {
    const handleOnline = () => {
      console.log("User Online");
    };

    const handleOffline = () => {
      console.log("User Offline");
    };

    // setup
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // cleanup
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // 3. Dependency Array [value]
  const [count, setCount] = useState(0);
  const handleCount = () => {
    setCount((prevCount) => prevCount + 1);
  };
  useEffect(() => {
    console.log("count updated", count);
  }, [count]);

  // 4. Multiple Dependencies
  const [married, setMarried] = useState(false);
  const [marks, setMarks] = useState(100);
  const [activeStatus, setActiveStatus] = useState(
    navigator.onLine ? "online" : "offline",
  );

  const handleMarried = () => {
    setMarried(!married);
    console.log("useEffect code run due to Married state changes");
  };
  const handleMarks = () => {
    setMarks((prevMarks) => prevMarks + 5);
    console.log("useEffect code run due to Marks state changes");
  };
  const handleOnline = () => {
    setActiveStatus("online");
    console.log("useEffect code run due to activeStatus state changes");
  };
  const handleOffline = () => {
    setActiveStatus("offline");
    console.log("useEffect code run due to activeStatus state changes");
  };

  useEffect(() => {
    console.log("useEffect ka code chala");
  }, [marks, married, activeStatus]);
  useEffect(() => {
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      // cleanup
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // 5. Document Title
  const [counting, setCounting] = useState(0);
  const handleCounting = () => {
    setCounting((prevCount) => prevCount + 1);
  };
  useEffect(() => {
    document.title = `Count: ${counting}`;
  }, [counting]);

  // 6. LocalStorage Synchronization ⭐
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("tasks");
    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  // set the tasks into localstorage
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  // 7. API fetch on component mount
  const [initialData, setInitialData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`https://picsum.photos/v2/list`);
        if (!response.ok) {
          throw new Error("Request failed!");
        }
        const result = await response.json();
        setInitialData(result);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, []);

  // 8. API Fetch When ID Changes ⭐⭐⭐
  const [userId, setUserId] = useState(2);
  useEffect(() => {
    const getUser = async () => {
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/users/${userId}`,
      );
      const data = await response.json();
      console.log(data);
    };
    getUser();
  }, [userId]);

  // 9. setInterval + Cleanup ⭐⭐⭐
  // useEffect(() => {
  //   const intervalId =  setInterval(() => {
  //     console.log("Tick");
  //   }, 1000);
  //   return () => {
  //     clearInterval(intervalId)
  //   }
  // }, []);

  //setup and cleanup pattern :
  // Why cleanup?
  // Without cleanup, the timer can continue running after the component is removed.
  useEffect(() => {
    // setup

    return () => {
      // cleanup
    };
  }, []);

  return (
    <div className="w-full h-screen flex-col gap-4  bg-zinc-900 flex justify-center items-center">
      <h1 className="text-zinc-500 font-mono tracking-tighter lg:text-[3rem] text-[1.5rem] opacity-30">
        Learning useEffect
      </h1>
      <button
        onClick={handleCount}
        className="font-semibold font-mono text-blue-500 py-2 px-4 bg-blue-300"
      >
        change count
      </button>

      <div className="multiple-dependency-useEffect p-8 w-[400px] h-[300px] bg-white">
        <div className="bg-zinc-900 py-2 h-30  gap-3 flex-col items-start rounded">
          <h1 className="text-white/40 font-mono ml-2">Multiple Dependency</h1>
          <button
            onClick={handleMarried}
            className="bg-green-400/40 mt-2 ml-2 text-green-500  py-2 px-4 rounded-md"
          >
            {married ? "Married" : "Unmarried"}
          </button>
          <button
            onClick={handleMarks}
            className="bg-red-400/40 text-red-400 ml-1 py-2 px-4 rounded-md"
          >
            Marks+
          </button>
          <button className="bg-teal-400/40 text-teal-500 ml-1 py-2 px-4 rounded-md">
            {activeStatus}
          </button>
        </div>
        <button
          onClick={handleCounting}
          className="bg-pink-400/40 text-pink-500 font-semibold rounded-md py-2 px-4 mt-4"
        >
          Update Title Count
        </button>
      </div>
    </div>
  );
}

export default App;
