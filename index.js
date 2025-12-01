const http = require("http");
const tasks = require('./tasks');
const fs = require("fs");
const server = http.createServer((req, res) => {

    if (req.url === "/tasks" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" })
        res.end(JSON.stringify(tasks))
    }

    else if (req.url === "/tasks" && req.method === "POST") {
        let body = "";
        req.on("data", chunk => (body += chunk));
        req.on("end", () => {
            if (!body) {
                res.writeHead(400, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ error: "Empty body not allowed" }));
            }
            else {
                const newTask = JSON.parse(body);
                if (!newTask.title || newTask.title.trim() === "") {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end("Title cannot be empty");
                }
                newTask.id = tasks.length + 1;
                tasks.push(newTask);
                res.writeHead(201, { "Content-Type": "application/json" });
                res.end(JSON.stringify(newTask));
            }

        });
    }

    else if (req.url.startsWith("/tasks/") && req.method === "PUT") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", () => {
            const id = Number(req.url.split("/")[2]);
            const taskIndex = tasks.findIndex(u => u.id === id);
            if (taskIndex === -1) {
                res.writeHead(404, { "Content-Type": "text/plain" });
                return res.end("task not found");
            }
            else {
                const updatedData = JSON.parse(body);
                tasks[taskIndex] = { id, ...updatedData };
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(tasks[taskIndex]));
            }
        })
    }
    else if (req.url.startsWith("/tasks/") && req.method === "DELETE") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", () => {
            const id = Number(req.url.split("/")[2]);
            const taskIndex = tasks.findIndex(t => t.id === id);
            if (taskIndex === -1) {
                res.writeHead(400, { "Content-Type": "text/plain" });
                return res.end("task not found");
            }
            else {
                const deletedTask = tasks.splice(taskIndex, 1);
                res.writeHead(200, { "Content-Type": "text/plain" });
                res.end(`successfully delete`);
            }
        })
    }
    else {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Page not found");
    }
})

server.listen(8001, () => {
    console.log("Server running on port 8001");
});
