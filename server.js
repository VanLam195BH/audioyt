import express from "express";
import ytdl from "ytdl-core";
import { spawn } from "child_process";

const app = express();

app.get("/play", async (req, res) => {
    const url = req.query.url;

    if (!url || !ytdl.validateURL(url)) {
        return res.json({ error: "Invalid YouTube URL" });
    }

    try {
        const ytStream = ytdl(url, {
            quality: "highestaudio",
            filter: "audioonly",
            highWaterMark: 1 << 25
        });

        const ffmpeg = spawn("ffmpeg", [
            "-i", "pipe:0",
            "-f", "mp3",
            "-codec:a", "libmp3lame",
            "-b:a", "128k",
            "pipe:1"
        ]);

        ytStream.pipe(ffmpeg.stdin);

        res.set({
            "Content-Type": "audio/mpeg",
            "Transfer-Encoding": "chunked"
        });

        ffmpeg.stdout.pipe(res);

    } catch (err) {
        console.log(err);
        res.json({ error: "Stream failed" });
    }
});

app.listen(8080, () => console.log("Audio Proxy running on 8080"));
