package com.zetallegue.tms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequestDTO {
    private String usuario;
    private String contraseña;
    private String organizacionSlug;
    /** "WEB" (default) o "APP". Solo APP bloquea login de vendedores. */
    private String origen;
}

