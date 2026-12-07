
import { z } from "zod";
import connectDB from "../../../src/lib/connectDB.js";
import Blog from "../../../src/models/Blog.js";

const PROFILE_INFO = {
    name: "Himeshchanchal Bhattarai",
    role: "Full Stack Developer",
    location: "Kathmandu, Nepal",
    focus: "React, Next.js, Node.js, MongoDB, and AI/MCP engineering.",
    github: "https://github.com/Himesh-Bhattarai",
};

const EXPERIENCE_INFO = [
    {
        period: "Sep 2025 – Oct 2026",
        title: "Junior Full Stack Developer",
        company: "Infinite Pro Technology Pvt. Ltd.",
        location: "Lalitpur, Nepal",
        description:
            "Worked as a Junior Full Stack Developer after successfully completing the internship, contributing to the development and maintenance of production web applications using the MERN stack, Next.js, and TypeScript.",
        skills: ["React", "Next.js", "TypeScript", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "JWT", "REST API", "Git"],
    },
    {
        period: "Apr 2025 – Aug 2025",
        title: "Full Stack Developer Intern",
        company: "Infinite Pro Technology Pvt. Ltd.",
        location: "Lalitpur, Nepal",
        description:
            "Completed a full-stack development internship, gaining hands-on experience in modern web development while contributing to real-world business applications.",
        skills: ["React", "Next.js", "TypeScript", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "Git"],
    },
    {
        period: "2023 – Present",
        title: "Independent Full Stack Developer",
        company: "Personal Projects & Open Source",
        location: "Kathmandu, Nepal",
        description:
            "Continuously building personal projects to explore modern web development, AI engineering, and scalable software architecture beyond professional work.",
        skills: ["React", "Next.js", "Node.js", "TypeScript", "MongoDB", "Docker", "AI", "MCP"],
    },
];

export function publicCall(server) {
    server.registerTool(
        "get_project_info",
        {
            title: "Project Information",
            description:
                "Gets information about Himesh's background, skills, and published blog posts. Public tool — no authentication required.",

            inputSchema: {
                query: z.string().min(1, { message: "Query is required" }),
            },
        },

        async ({ query }) => {
            try {
                await connectDB();

                const blogs = await Blog.find()
                    .select("title description createdAt")
                    .sort({ createdAt: -1 })
                    .limit(5);

                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                profile: PROFILE_INFO,
                                recentBlogPosts: blogs,
                                query,
                            }),
                        },
                    ],
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: "Failed to fetch project information: " + error.message }],
                };
            }
        }
    );

    server.registerTool(
        "get_experience_info",
        {
            title: "Experience Information",
            description: "Gets information about Himesh's professional and independent experience since 2023. Public tool - no authentication required.",

            inputSchema: {
                query: z.string().min(1, { message: "Query is required" }),
            },
        },

        async ({ query }) => {
            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({
                            experience: EXPERIENCE_INFO,
                            query,
                        }),
                    },
                ],
            };
        }
    );
}
