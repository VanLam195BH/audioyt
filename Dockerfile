FROM node:18

# Cài ffmpeg
RUN apt-get update && apt-get install -y ffmpeg

WORKDIR /app

COPY package.json .
RUN npm install

COPY . .

EXPOSE 8080
CMD ["npm", "start"]
