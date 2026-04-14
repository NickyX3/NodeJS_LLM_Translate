## NodeJS LLM Translate Proxy

### Russian

Простой локальный сервер на nodejs, который реализует Libre Translate API (Google Translate v1 API) 
и проксирующий запросы на локальную LM Studio с запущенным сервером с любой подходящей моделью, например gemma3-4b.

Отредактируйте .env на предмет на каком порту запускать сам сервер, где LM Studio и какую модель в ней запустить. 
Например:

```
PORT=5000 # порт, на котором работает сам сервер
LM_STUDIO_URL=http://localhost:1234/v1/chat/completions # LM Studio API ссылка
MODEL_NAME=google/gemma-3-4b # идентификатор модели, смотрите в сервере LM Studio
```

Сам сервер практически написан за три минуты с помощью GEMMA4 ради эксперимента, потому что мне нужна 
была быстрая off-line замена Google Translate API. 

### English

A simple local node.js server that implements the Libre Translate API (Google Translate v1 API)
and proxies requests to a local LM Studio running a server with any suitable model, such as gemma3-4b.

Edit .env to specify the port to run the server on, where LM Studio is, and which model to run.

For example:

```
PORT=5000 # port of translate server
LM_STUDIO_URL=http://localhost:1234/v1/chat/completions # LM ​​Studio API point
MODEL_NAME=google/gemma-3-4b # model id name
```

The server itself was written in about three minutes using GEMMA4 for the sake of experimentation, because I needed a quick offline replacement for the Google Translate API.