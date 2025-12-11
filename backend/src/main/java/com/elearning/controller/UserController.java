package com.elearning.controller;

import com.elearning.model.UserInfo;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {
    
    /**
     * GET /me → renvoie les claims du token
     */
    @GetMapping("/me")
    public ResponseEntity<UserInfo> getCurrentUser(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof Jwt) {
            Jwt jwt = (Jwt) authentication.getPrincipal();
            
            // Extract user information from JWT claims
            String username = jwt.getClaimAsString("preferred_username");
            String email = jwt.getClaimAsString("email");
            String firstName = jwt.getClaimAsString("given_name");
            String lastName = jwt.getClaimAsString("family_name");
            
            // Extract roles from realm_access
            List<String> roles = null;
            Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
            if (realmAccess != null && realmAccess.get("roles") != null) {
                roles = ((List<String>) realmAccess.get("roles")).stream()
                    .filter(role -> role.startsWith("ROLE_"))
                    .collect(Collectors.toList());
            }
            
            UserInfo userInfo = new UserInfo(username, email, firstName, lastName, roles);
            return ResponseEntity.ok(userInfo);
        }
        
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }
    
    /**
     * Test endpoint to verify authentication
     */
    @GetMapping("/test")
    public ResponseEntity<String> test(Authentication authentication) {
        if (authentication != null) {
            return ResponseEntity.ok("Hello " + authentication.getName() + "! You are authenticated.");
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }
}