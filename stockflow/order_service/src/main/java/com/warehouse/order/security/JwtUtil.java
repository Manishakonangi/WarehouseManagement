package com.warehouse.order.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;

@Component
public class JwtUtil {

    private static final String SECRET ="M83774gshfgesIDHJHJHjhdwytjwiueMYDJ123456789";
         

    private Key getSignKey() {
        return Keys.hmacShaKeyFor(SECRET.getBytes());
    }

 
    public Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSignKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }


    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

   
    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

 
    public boolean validateToken(String token) {
        try {
            extractAllClaims(token);
            return true;
        } catch (Exception e) {
            System.out.println("JWT Validation Failed: " + e.getMessage());
            return false;
        }
    }
}






