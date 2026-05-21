package com.example.proyecto.repository;

import com.example.proyecto.model.Usuario;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Repository;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class UsuarioRepository {

    private final ObjectMapper mapper = new ObjectMapper();
    private final File archivo = new File("data/usuarios.json");

    private List<Usuario> leerTodos() {
        try {
            if (!archivo.exists() || archivo.length() == 0) return new ArrayList<>();
            return mapper.readValue(archivo, new TypeReference<List<Usuario>>() {});
        } catch (IOException e) {
            return new ArrayList<>();
        }
    }

    private void guardarTodos(List<Usuario> lista) {
        try {
            archivo.getParentFile().mkdirs();
            mapper.writerWithDefaultPrettyPrinter().writeValue(archivo, lista);
        } catch (IOException e) {
            throw new RuntimeException("Error al guardar usuarios.json", e);
        }
    }

    public Usuario save(Usuario usuario) {
        List<Usuario> lista = leerTodos();

        if (usuario.getId() == null) {
            long nuevoId = lista.stream()
                    .mapToLong(u -> u.getId() != null ? u.getId() : 0)
                    .max().orElse(0) + 1;
            usuario.setId(nuevoId);
            lista.add(usuario);
        } else {
            boolean encontrado = false;
            for (int i = 0; i < lista.size(); i++) {
                if (lista.get(i).getId().equals(usuario.getId())) {
                    lista.set(i, usuario);
                    encontrado = true;
                    break;
                }
            }
            if (!encontrado) lista.add(usuario);
        }

        guardarTodos(lista);
        return usuario;
    }

    public List<Usuario> findAll() {
        return leerTodos();
    }

    public Optional<Usuario> findById(Long id) {
        return leerTodos().stream()
                .filter(u -> u.getId().equals(id))
                .findFirst();
    }

    public void deleteById(Long id) {
        List<Usuario> lista = leerTodos();
        if (lista.removeIf(u -> u.getId().equals(id))) {
            guardarTodos(lista);
        }
    }

    public long count() {
        return leerTodos().size();
    }
}