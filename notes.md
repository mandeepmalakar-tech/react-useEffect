# React `useEffect` — Complete Revision Notes

> Practical notes + coding scenarios for React `useEffect`.
> Goal: understand **when**, **why**, and **when NOT** to use `useEffect`.

---

## 1. What is `useEffect`?

`useEffect` is a React Hook used to synchronize a component with an **external system**.

Common external systems:

- API requests
- Browser APIs
- `localStorage`
- Timers
- Event listeners
- WebSockets/subscriptions
- DOM/document APIs

Basic syntax:

```tsx
useEffect(() => {
  // side effect
}, [dependencies]);
```

### Mental model

```text
React renders UI
      ↓
Effect runs
      ↓
Synchronize with something outside React
```

---

# 2. No Dependency Array

```tsx
useEffect(() => {
  console.log("Effect ran");
});
```

### Behavior

Runs after **every render**.

```text
render → effect
render → effect
render → effect
```

### Use carefully

This is usually not what you want for API calls or expensive work.

---

# 3. Empty Dependency Array `[]`

```tsx
useEffect(() => {
  console.log("Component mounted");
}, []);
```

Runs after the component mounts.

Typical uses:

- Initial API request
- Initial setup
- Reading initial browser state
- Starting a subscription/timer

Example:

```tsx
useEffect(() => {
  fetchUsers();
}, []);
```

### Important

In React Strict Mode during development, effects may be run more than once to help detect unsafe side effects. Do not assume development behavior means production will execute it the same way.

---

# 4. Dependency Array `[value]`

```tsx
useEffect(() => {
  console.log("Count changed:", count);
}, [count]);
```

Runs:

1. After initial mount
2. When `count` changes

It does **not** run just because some unrelated state changed.

---

# 5. Multiple Dependencies

```tsx
useEffect(() => {
  console.log("Effect triggered");
}, [userId, page]);
```

Runs when either:

- `userId` changes
- `page` changes

Think:

```text
[userId, page]
     ↓
If either dependency changes
     ↓
Run effect
```

---

# 6. Document Title

A simple synchronization example:

```tsx
const [count, setCount] = useState(0);

useEffect(() => {
  document.title = `Count: ${count}`;
}, [count]);
```

Whenever `count` changes, the browser tab title changes.

---

# 7. LocalStorage Synchronization ⭐

React state:

```tsx
const [tasks, setTasks] = useState([]);
```

Synchronize it with `localStorage`:

```tsx
useEffect(() => {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}, [tasks]);
```

### Flow

```text
tasks changes
     ↓
useEffect
     ↓
JSON.stringify(tasks)
     ↓
localStorage
```

### Reading initial data

```tsx
const [tasks, setTasks] = useState(() => {
  const saved = localStorage.getItem("tasks");
  return saved ? JSON.parse(saved) : [];
});
```

---

# 8. API Fetch on Mount ⭐⭐⭐

Example:

```tsx
const [data, setData] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  const getData = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "https://picsum.photos/v2/list"
      );

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const result = await response.json();
      setData(result);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  getData();
}, []);
```

### Important

Do **not** do:

```tsx
useEffect(async () => {
  // ❌
}, []);
```

Instead, create an async function inside the effect.

---

# 9. API Fetch When ID Changes ⭐⭐⭐

```tsx
const [userId, setUserId] = useState(1);

useEffect(() => {
  const getUser = async () => {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/users/${userId}`
    );

    const data = await response.json();
    console.log(data);
  };

  getUser();
}, [userId]);
```

Now:

```text
userId = 1 → fetch user 1
userId = 2 → fetch user 2
userId = 3 → fetch user 3
```

This is called a **dependent effect**.

---

# 10. `setInterval` + Cleanup ⭐⭐⭐

Start an interval:

```tsx
useEffect(() => {
  const intervalId = setInterval(() => {
    console.log("Tick");
  }, 1000);

  return () => {
    clearInterval(intervalId);
  };
}, []);
```

### Why cleanup?

Without cleanup, the timer can continue running after the component is removed.

### Cleanup pattern

```tsx
useEffect(() => {
  // setup

  return () => {
    // cleanup
  };
}, []);
```

---

# 11. `setTimeout` + Cleanup

```tsx
useEffect(() => {
  const timeoutId = setTimeout(() => {
    console.log("Executed");
  }, 3000);

  return () => {
    clearTimeout(timeoutId);
  };
}, []);
```

Cleanup prevents the timeout from firing after it is no longer needed.

---

# 12. Window Event Listener ⭐⭐⭐

Example: track window width.

```tsx
const [width, setWidth] = useState(window.innerWidth);

useEffect(() => {
  const handleResize = () => {
    setWidth(window.innerWidth);
  };

  window.addEventListener("resize", handleResize);

  return () => {
    window.removeEventListener("resize", handleResize);
  };
}, []);
```

### Critical rule

The function passed to `removeEventListener` must be the same function that was added.

Correct:

```tsx
window.addEventListener("resize", handleResize);

return () => {
  window.removeEventListener("resize", handleResize);
};
```

---

# 13. Search API

```tsx
const [query, setQuery] = useState("");

useEffect(() => {
  if (!query.trim()) return;

  // search API
}, [query]);
```

Problem:

```text
r
re
rea
reac
react
```

Could cause **5 API requests**.

This leads to debouncing.

---

# 14. Debounced Search ⭐⭐⭐

Goal:

```text
User types
    ↓
Wait 500ms
    ↓
No new typing?
    ↓
API request
```

Example:

```tsx
useEffect(() => {
  const timeoutId = setTimeout(() => {
    if (query.trim()) {
      searchAPI(query);
    }
  }, 500);

  return () => {
    clearTimeout(timeoutId);
  };
}, [query]);
```

### What happens?

If the user types again before 500ms:

```text
old timeout
    ↓
cleanup
    ↓
clearTimeout()
    ↓
new timeout
```

Only the final query gets searched.

---

# 15. AbortController ⭐⭐⭐

Useful when an API request should be cancelled.

```tsx
useEffect(() => {
  const controller = new AbortController();

  const getData = async () => {
    try {
      const response = await fetch(url, {
        signal: controller.signal,
      });

      const data = await response.json();
      setData(data);
    } catch (error) {
      if (error.name !== "AbortError") {
        setError(error.message);
      }
    }
  };

  getData();

  return () => {
    controller.abort();
  };
}, [url]);
```

### Why?

Imagine:

```text
Request A → query: react
Request B → query: react hooks
```

If A is no longer useful, cleanup can cancel it.

---

# 16. Cleanup on Dependency Change

Cleanup isn't only for unmounting.

For:

```tsx
useEffect(() => {
  // setup

  return () => {
    // cleanup
  };
}, [roomId]);
```

When `roomId` changes:

```text
old effect
    ↓
cleanup old subscription
    ↓
new effect
    ↓
setup new subscription
```

This is extremely important for:

- WebSockets
- subscriptions
- event listeners
- timers
- API cancellation

---

# 17. Infinite Loop — Common Mistake ⚠️

This can create an endless update cycle:

```tsx
useEffect(() => {
  setCount(count + 1);
}, [count]);
```

Flow:

```text
count changes
   ↓
effect runs
   ↓
setCount()
   ↓
render
   ↓
count changes
   ↓
effect runs again
   ↓
...
```

### Rule

Be careful when an effect updates a state that is also one of its dependencies.

---

# 18. Object Dependency Problem

Example:

```tsx
const user = {
  name: "Mandeep"
};

useEffect(() => {
  console.log(user);
}, [user]);
```

Objects are compared by **reference**, not by their contents.

A new object can be created on every render:

```text
render 1 → user reference A
render 2 → user reference B
render 3 → user reference C
```

So the effect can run more often than expected.

---

# 19. Function Dependency Problem

Example:

```tsx
const fetchData = () => {
  // ...
};

useEffect(() => {
  fetchData();
}, [fetchData]);
```

Functions created inside the component can get a new reference on each render.

This is one reason `useCallback` exists.

Do not blindly add/remove dependencies to silence warnings. Understand why the dependency exists first.

---

# 20. Derived Data — DON'T Use `useEffect` ❌

Bad:

```tsx
const [fullName, setFullName] = useState("");

useEffect(() => {
  setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);
```

Better:

```tsx
const fullName = `${firstName} ${lastName}`;
```

### Rule

If something can be calculated directly during render, you usually don't need an effect.

---

# 21. User Action — DON'T Use `useEffect` ❌

If something happens because the user clicked:

```tsx
const handleSubmit = () => {
  // submit data
};
```

Use the event handler.

Not:

```tsx
useEffect(() => {
  // wait for some state just to detect a click
}, [submitted]);
```

### Rule

```text
User action → Event handler
```

---

# 22. Pure Calculation — DON'T Use `useEffect` ❌

Bad:

```tsx
const [total, setTotal] = useState(0);

useEffect(() => {
  setTotal(price * quantity);
}, [price, quantity]);
```

Better:

```tsx
const total = price * quantity;
```

---

# 23. Multiple Effects

You can have multiple effects.

```tsx
useEffect(() => {
  document.title = `Count: ${count}`;
}, [count]);

useEffect(() => {
  localStorage.setItem("theme", theme);
}, [theme]);
```

Prefer separate effects when they represent **different synchronization concerns**.

---

# 24. Effect Execution Order

Given:

```tsx
useEffect(() => {
  console.log("Effect A");
}, []);

useEffect(() => {
  console.log("Effect B");
}, []);
```

Both effects run after the render.

Don't use separate effects as a substitute for ordinary synchronous code. Keep effects focused on synchronization.

---

# 25. Cleanup + Effect Lifecycle

For an effect with dependencies:

```tsx
useEffect(() => {
  // setup

  return () => {
    // cleanup
  };
}, [value]);
```

Think:

```text
Initial render
     ↓
setup

value changes
     ↓
cleanup previous effect
     ↓
setup new effect

component unmounts
     ↓
cleanup
```

This mental model is extremely important.

---

# 26. The `useEffect` Decision Rule ⭐⭐⭐

Before writing an effect, ask:

### Is this synchronizing React with an external system?

If YES:

```text
useEffect
```

Examples:

```text
API
localStorage
timer
event listener
WebSocket
document.title
subscription
```

If NO, ask:

### Is it caused directly by a user action?

```text
YES → event handler
```

### Is it just derived/calculated data?

```text
YES → normal JavaScript
```

---

# 27. Quick Reference

```text
useEffect(() => {
  // runs after every render
});
```

```text
useEffect(() => {
  // runs after mount
}, []);
```

```text
useEffect(() => {
  // runs after mount + when count changes
}, [count]);
```

```text
useEffect(() => {
  // setup

  return () => {
    // cleanup
  };
}, []);
```

```text
useEffect(() => {
  // setup based on dependency

  return () => {
    // cleanup previous setup
  };
}, [dependency]);
```

---

# 28. Practical Scenarios to Code

Use these as your coding checklist:

- [ ] Run effect after every render
- [ ] Run effect once on mount
- [ ] Run effect when state changes
- [ ] Multiple dependencies
- [ ] Update document title
- [ ] Save state to localStorage
- [ ] Load initial state from localStorage
- [ ] Fetch API on mount
- [ ] Loading state
- [ ] Error state
- [ ] Fetch based on ID
- [ ] `setInterval`
- [ ] `setInterval` cleanup
- [ ] `setTimeout`
- [ ] `setTimeout` cleanup
- [ ] Window resize listener
- [ ] Event listener cleanup
- [ ] Search API
- [ ] Debounced search
- [ ] AbortController
- [ ] Cleanup when dependency changes
- [ ] Infinite-loop example
- [ ] Object dependency issue
- [ ] Function dependency issue
- [ ] Multiple independent effects
- [ ] Identify when NOT to use `useEffect`

---

# 🧠 Final Mental Model

```text
                 useEffect
                     │
          ┌──────────┴──────────┐
          │                     │
   Synchronize with        NOT an effect
   external system              │
          │               ┌─────┴─────┐
          │               │           │
        API            User action   Derived data
        Timer               ↓           ↓
        DOM            Event handler  JS calculation
        Storage
        Events
        WebSocket
```

## ⭐ Golden Rule

> **`useEffect` is not "code that runs after rendering."**
>
> Its real purpose is **synchronizing React with something outside React.**

This distinction will save you from a *lot* of unnecessary `useEffect` code.
