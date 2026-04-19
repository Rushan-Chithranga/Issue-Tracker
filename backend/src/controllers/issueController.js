const { pool } = require("../config/database");

const getIssues = async (req, res, next) => {
  try {
    const {
      page = "1",
      limit = "10",
      search = "",
      status,
      priority,
      severity,
      sort = "created_at",
      order = "desc",
    } = req.query;

    // ✅ SAFE parsing
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const offset = (pageNum - 1) * limitNum;

    const allowedSorts = [
      "created_at",
      "updated_at",
      "title",
      "priority",
      "status",
    ];
    const sortCol = allowedSorts.includes(sort) ? sort : "created_at";
    const sortOrder = order === "asc" ? "ASC" : "DESC";

    let whereClauses = [];
    let params = [];

    if (search) {
      whereClauses.push("(i.title LIKE ? OR i.description LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    if (status) {
      whereClauses.push("i.status = ?");
      params.push(status);
    }

    if (priority) {
      whereClauses.push("i.priority = ?");
      params.push(priority);
    }

    if (severity) {
      whereClauses.push("i.severity = ?");
      params.push(severity);
    }

    const whereSQL = whereClauses.length
      ? `WHERE ${whereClauses.join(" AND ")}`
      : "";

    // ✅ DEBUG (IMPORTANT — run once)
    console.log("WHERE:", whereSQL);
    console.log("PARAMS:", params);

    // ✅ COUNT QUERY (SAFE)
    let countResult;
    if (params.length > 0) {
      [countResult] = await pool.execute(
        `SELECT COUNT(*) as total FROM issues i ${whereSQL}`,
        params,
      );
    } else {
      [countResult] = await pool.query(
        `SELECT COUNT(*) as total FROM issues i`,
      );
    }

    const total = countResult[0].total;

    // ✅ DATA QUERY
    const dataQuery = `
      SELECT 
        i.*,
        u1.name as creator_name, u1.avatar_color as creator_color,
        u2.name as assignee_name, u2.avatar_color as assignee_color
      FROM issues i
      LEFT JOIN users u1 ON i.created_by = u1.id
      LEFT JOIN users u2 ON i.assigned_to = u2.id
      ${whereSQL}
      ORDER BY i.${sortCol} ${sortOrder}
      LIMIT ? OFFSET ?
    `;

    const finalParams = [...params, limitNum, offset];

    console.log("FINAL PARAMS:", finalParams);
    const finalQuery = `
  SELECT 
    i.*,
    u1.name as creator_name, u1.avatar_color as creator_color,
    u2.name as assignee_name, u2.avatar_color as assignee_color
  FROM issues i
  LEFT JOIN users u1 ON i.created_by = u1.id
  LEFT JOIN users u2 ON i.assigned_to = u2.id
  ${whereSQL}
  ORDER BY i.${sortCol} ${sortOrder}
  LIMIT ${limitNum} OFFSET ${offset}
`;

    // ⚠️ use query instead of execute
    const [issues] = await pool.query(finalQuery, params);

    // ✅ STATUS COUNTS
    const [counts] = await pool.query(
      `SELECT status, COUNT(*) as count FROM issues GROUP BY status`,
    );

    const statusCounts = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
    counts.forEach((row) => {
      statusCounts[row.status] = row.count;
    });

    res.json({
      issues,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
      statusCounts,
    });
  } catch (error) {
    console.error("GET ISSUES ERROR:", error);
    next(error);
  }
};

const getIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      `
      SELECT 
        i.*,
        u1.name as creator_name, u1.avatar_color as creator_color,
        u2.name as assignee_name, u2.avatar_color as assignee_color
      FROM issues i
      LEFT JOIN users u1 ON i.created_by = u1.id
      LEFT JOIN users u2 ON i.assigned_to = u2.id
      WHERE i.id = ?
    `,
      [id],
    );

    if (!rows.length)
      return res.status(404).json({ message: "Issue not found" });

    const [comments] = await pool.execute(
      `
      SELECT c.*, u.name as author_name, u.avatar_color as author_color
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.issue_id = ?
      ORDER BY c.created_at ASC
    `,
      [id],
    );

    res.json({ issue: rows[0], comments });
  } catch (error) {
    next(error);
  }
};

const createIssue = async (req, res, next) => {
  console.log(req.body, "log");

  try {
    let {
      title,
      description,
      priority = "medium",
      severity = "moderate",
      assigned_to,
      tags,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    const assignedToValue = assigned_to ? Number(assigned_to) : null;

    if (assigned_to && isNaN(assignedToValue)) {
      return res.status(400).json({ message: "Invalid assigned_to value" });
    }

    const values = [
      title.trim(),
      description || null,
      priority,
      severity,
      Number(req.user.id),
      assignedToValue,
      tags || null,
    ];

    const [result] = await pool.execute(
      `INSERT INTO issues 
      (title, description, priority, severity, created_by, assigned_to, tags) 
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      values,
    );

    const [rows] = await pool.execute(
      `SELECT 
        i.*, 
        u1.name AS creator_name, 
        u1.avatar_color AS creator_color,
        u2.name AS assignee_name, 
        u2.avatar_color AS assignee_color
      FROM issues i
      LEFT JOIN users u1 ON i.created_by = u1.id
      LEFT JOIN users u2 ON i.assigned_to = u2.id
      WHERE i.id = ?`,
      [result.insertId],
    );

    return res.status(201).json({
      message: "Issue created",
      issue: rows[0],
    });
  } catch (error) {
    console.error("Create Issue Error:", error);
    next(error);
  }
};

const updateIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      priority,
      severity,
      status,
      assigned_to,
      tags,
      resolution_note,
    } = req.body;

    const [existing] = await pool.execute("SELECT * FROM issues WHERE id = ?", [
      id,
    ]);
    if (!existing.length)
      return res.status(404).json({ message: "Issue not found" });

    const issue = existing[0];
    const updates = {};

    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description;
    if (priority !== undefined) updates.priority = priority;
    if (severity !== undefined) updates.severity = severity;
    if (status !== undefined) {
      updates.status = status;
      if (status === "resolved" && issue.status !== "resolved")
        updates.resolved_at = new Date();
      if (status === "closed" && issue.status !== "closed")
        updates.closed_at = new Date();
    }
    if (assigned_to !== undefined) updates.assigned_to = assigned_to || null;
    if (tags !== undefined) updates.tags = tags;
    if (resolution_note !== undefined)
      updates.resolution_note = resolution_note;

    if (!Object.keys(updates).length)
      return res.status(400).json({ message: "No fields to update" });

    const setSQL = Object.keys(updates)
      .map((k) => `${k} = ?`)
      .join(", ");
    const values = [...Object.values(updates), id];

    await pool.execute(`UPDATE issues SET ${setSQL} WHERE id = ?`, values);

    const [rows] = await pool.execute(
      `
      SELECT i.*, u1.name as creator_name, u1.avatar_color as creator_color,
        u2.name as assignee_name, u2.avatar_color as assignee_color
      FROM issues i
      LEFT JOIN users u1 ON i.created_by = u1.id
      LEFT JOIN users u2 ON i.assigned_to = u2.id
      WHERE i.id = ?
    `,
      [id],
    );

    res.json({ message: "Issue updated", issue: rows[0] });
  } catch (error) {
    next(error);
  }
};

const deleteIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.execute(
      "SELECT id FROM issues WHERE id = ?",
      [id],
    );
    if (!existing.length)
      return res.status(404).json({ message: "Issue not found" });

    await pool.execute("DELETE FROM issues WHERE id = ?", [id]);
    res.json({ message: "Issue deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const [result] = await pool.execute(
      "INSERT INTO comments (issue_id, user_id, content) VALUES (?, ?, ?)",
      [id, req.user.id, content.trim()],
    );

    const [rows] = await pool.execute(
      "SELECT c.*, u.name as author_name, u.avatar_color as author_color FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?",
      [result.insertId],
    );

    res.status(201).json({ comment: rows[0] });
  } catch (error) {
    next(error);
  }
};

const exportIssues = async (req, res, next) => {
  try {
    const { format = "json", status, priority } = req.query;
    let whereClauses = [];
    let params = [];

    if (status) {
      whereClauses.push("i.status = ?");
      params.push(status);
    }
    if (priority) {
      whereClauses.push("i.priority = ?");
      params.push(priority);
    }

    const whereSQL = whereClauses.length
      ? `WHERE ${whereClauses.join(" AND ")}`
      : "";

    const [issues] = await pool.execute(
      `
      SELECT i.id, i.title, i.description, i.status, i.priority, i.severity, i.tags,
        i.created_at, i.updated_at, i.resolved_at,
        u1.name as created_by, u2.name as assigned_to
      FROM issues i
      LEFT JOIN users u1 ON i.created_by = u1.id
      LEFT JOIN users u2 ON i.assigned_to = u2.id
      ${whereSQL}
      ORDER BY i.created_at DESC
    `,
      params,
    );

    if (format === "csv") {
      const headers = [
        "ID",
        "Title",
        "Description",
        "Status",
        "Priority",
        "Severity",
        "Tags",
        "Created By",
        "Assigned To",
        "Created At",
        "Updated At",
        "Resolved At",
      ];
      const rows = issues.map((i) => [
        i.id,
        `"${(i.title || "").replace(/"/g, '""')}"`,
        `"${(i.description || "").replace(/"/g, '""')}"`,
        i.status,
        i.priority,
        i.severity,
        i.tags || "",
        i.created_by || "",
        i.assigned_to || "",
        i.created_at,
        i.updated_at,
        i.resolved_at || "",
      ]);
      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join(
        "\n",
      );
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", 'attachment; filename="issues.csv"');
      return res.send(csv);
    }

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", 'attachment; filename="issues.json"');
    res.json(issues);
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const [users] = await pool.execute(
      "SELECT id, name, email, role, avatar_color FROM users ORDER BY name",
    );
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIssues,
  getIssue,
  createIssue,
  updateIssue,
  deleteIssue,
  addComment,
  exportIssues,
  getUsers,
};
