package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
)

type Product struct {
	ID    int    `json:"id"`
	Name  string `json:"name"`
	Price int    `json:"price"`
}

type Response struct {
	Service string    `json:"service"`
	Lang    string    `json:"lang"`
	Version string    `json:"version"`
	Pod     string    `json:"pod"`
	Items   []Product `json:"items"`
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	version := os.Getenv("APP_VERSION")
	if version == "" {
		version = "v1"
	}
	hostname, _ := os.Hostname()

	http.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok\n"))
	})

	http.HandleFunc("/products", func(w http.ResponseWriter, r *http.Request) {
		resp := Response{
			Service: "product-service",
			Lang:    "Go",
			Version: version,
			Pod:     hostname,
			Items: []Product{
				{ID: 1, Name: "Docker入門書", Price: 2800},
				{ID: 2, Name: "Kubernetes実践ガイド", Price: 3600},
			},
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_ = json.NewEncoder(w).Encode(resp)
	})

	log.Printf("product-service (%s) listening on :%s", version, port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
