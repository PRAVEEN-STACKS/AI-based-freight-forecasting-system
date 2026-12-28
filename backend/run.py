import uvicorn

if __name__ == "__main__":
    # reload=False — eliminates the ~2s watchfiles overhead per request
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=False,
        workers=1,
    )
