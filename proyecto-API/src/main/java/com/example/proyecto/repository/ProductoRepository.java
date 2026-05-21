package com.example.proyecto.repository;

import com.example.proyecto.model.Producto;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Repository;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class ProductoRepository {

    private final ObjectMapper mapper = new ObjectMapper();
    private final File archivo = new File("data/productos.json");

    private List<Producto> leerTodos() {
        try {
            if (!archivo.exists() || archivo.length() == 0) return new ArrayList<>();
            return mapper.readValue(archivo, new TypeReference<List<Producto>>() {});
        } catch (IOException e) {
            return new ArrayList<>();
        }
    }

    private void guardarTodos(List<Producto> lista) {
        try {
            archivo.getParentFile().mkdirs();
            mapper.writerWithDefaultPrettyPrinter().writeValue(archivo, lista);
        } catch (IOException e) {
            throw new RuntimeException("Error al guardar productos.json", e);
        }
    }

    public Producto save(Producto producto) {
        List<Producto> lista = leerTodos();

        if (producto.getId() == null) {
            long nuevoId = lista.stream()
                    .mapToLong(p -> p.getId() != null ? p.getId() : 0)
                    .max().orElse(0) + 1;
            producto.setId(nuevoId);
            lista.add(producto);
        } else {
            boolean encontrado = false;
            for (int i = 0; i < lista.size(); i++) {
                if (lista.get(i).getId().equals(producto.getId())) {
                    lista.set(i, producto);
                    encontrado = true;
                    break;
                }
            }
            if (!encontrado) lista.add(producto);
        }

        guardarTodos(lista);
        return producto;
    }

    public Optional<Producto> findById(Long id) {
        return leerTodos().stream()
                .filter(p -> p.getId().equals(id))
                .findFirst();
    }

    public List<Producto> findAll() {
        return leerTodos();
    }

    public boolean deleteById(Long id) {
        List<Producto> lista = leerTodos();
        boolean eliminado = lista.removeIf(p -> p.getId().equals(id));
        if (eliminado) guardarTodos(lista);
        return eliminado;
    }

    public long count() {
        return leerTodos().size();
    }
}