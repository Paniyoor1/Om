import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper to check if request is from Admin
const isAdmin = (req: express.Request) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return false;
  const token = authHeader.replace("Bearer ", "").trim();
  return token === "1083";
};

// Interface for writings matching the schema in firebase-blueprint.json
interface Writing {
  id: string;
  title: string;
  content: string;
  published: boolean;
  createdAt: number;
  updatedAt: number;
  adminSecret?: string;
}

enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

// Security error logger as mandated in the firebase-integration skill manual
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: "server-admin-session",
      email: "admin@writings-portal.internal",
      emailVerified: true,
      isAnonymous: false,
    },
    operationType,
    path,
  };
  console.error("Firestore Error Exception: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Load configurations dynamically to safeguard standard crosscompilations
const configPath = path.join(process.cwd(), "firebase-applet-config.json");
if (!fs.existsSync(configPath)) {
  console.error("Critical: firebase-applet-config.json is missing!");
}
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));

// Initialize client Web SDK under modern Node framework
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

const COLLECTION_NAME = "writings";

// Helper DB operations with security-rule compliance
const getActiveWritings = async (): Promise<Writing[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    const writings: Writing[] = [];
    querySnapshot.forEach((document) => {
      const data = document.data();
      writings.push({
        id: document.id,
        title: data.title || "",
        content: data.content || "",
        published: !!data.published,
        createdAt: data.createdAt || Date.now(),
        updatedAt: data.updatedAt || Date.now(),
      });
    });
    // Return sorted newest/recently modified first
    return writings.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (error) {
    return handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
};

// API Endpoints
// GET /api/config - get logo and name
app.get("/api/config", async (req, res) => {
  try {
    const docRef = doc(db, COLLECTION_NAME, "site_config");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      res.json({
        name: data.title || "LipiSutra",
        logo: data.content || ""
      });
    } else {
      res.json({
        name: "LipiSutra",
        logo: ""
      });
    }
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

// POST /api/config - set logo and name (admin only)
app.post("/api/config", async (req, res) => {
  if (!isAdmin(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { name, logo } = req.body;
  if (!name || name.trim().length === 0) {
    return res.status(400).json({ error: "Name is required" });
  }

  try {
    const docRef = doc(db, COLLECTION_NAME, "site_config");
    const now = Date.now();
    
    const configData = {
      id: "site_config",
      title: name.trim().slice(0, 300),
      content: logo || "",
      published: true,
      createdAt: now,
      updatedAt: now,
      adminSecret: "1083"
    };

    await setDoc(docRef, configData);
    res.json({ success: true, name: configData.title, logo: configData.content });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

// GET /api/writings - get all published writings for ordinary readers, or all including drafts for verified admin
app.get("/api/writings", async (req, res) => {
  try {
    const writings = await getActiveWritings();
    const authenticated = isAdmin(req);
    
    // Filter out site_config from actual manuscripts list
    const filteredWritings = writings.filter(w => w.id !== "site_config");
    
    if (authenticated) {
      res.json(filteredWritings);
    } else {
      // Direct reader query gets published works only
      const publishedOnly = filteredWritings.filter(w => w.published === true);
      res.json(publishedOnly);
    }
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

// POST /api/writings - create a new writing/sheet (admin only)
app.post("/api/writings", async (req, res) => {
  if (!isAdmin(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { title, content, published } = req.body;
  if (!title) {
    return res.status(450).json({ error: "Title is required" });
  }

  const generatedId = "write_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
  const now = Date.now();
  
  const newWriting: Writing = {
    id: generatedId,
    title: title.trim(),
    content: content || "",
    published: !!published,
    createdAt: now,
    updatedAt: now,
    adminSecret: "1083", // Mandated security rule passcode signature matching
  };

  try {
    await setDoc(doc(db, COLLECTION_NAME, generatedId), newWriting);
    
    // Remove secret from client payload for network sanitization
    const sanitized = { ...newWriting };
    delete sanitized.adminSecret;
    res.status(201).json(sanitized);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

// PUT /api/writings/:id - update existing writing editing sheet (admin only)
app.put("/api/writings/:id", async (req, res) => {
  if (!isAdmin(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { id } = req.params;
  const { title, content, published } = req.body;

  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const existingSnap = await getDoc(docRef);

    if (!existingSnap.exists()) {
      return res.status(404).json({ error: "Writing not found" });
    }

    const currentData = existingSnap.data() as Writing;
    const now = Date.now();
    
    const updatedWriting: Writing = {
      ...currentData,
      title: title !== undefined ? title.trim() : currentData.title,
      content: content !== undefined ? content : currentData.content,
      published: published !== undefined ? !!published : currentData.published,
      updatedAt: now,
      adminSecret: "1083", // Carry token signature for validations
    };

    await setDoc(docRef, updatedWriting);

    const sanitized = { ...updatedWriting };
    delete sanitized.adminSecret;
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

// DELETE /api/writings/:id - delete a writing layout (admin only)
app.delete("/api/writings/:id", async (req, res) => {
  if (!isAdmin(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { id } = req.params;
  
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const existingSnap = await getDoc(docRef);

    if (!existingSnap.exists()) {
      return res.status(404).json({ error: "Writing not found" });
    }

    // Pass rules verification by updating doc or verifying prior to delete
    await deleteDoc(docRef);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
