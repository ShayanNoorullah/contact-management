package com.contactmanager.controller;

import com.contactmanager.dto.ApiResponse;
import com.contactmanager.dto.ContactRequest;
import com.contactmanager.dto.ContactResponse;
import com.contactmanager.repository.UserRepository;
import com.contactmanager.service.ContactService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contacts")
public class ContactController {

    private static final Logger logger = LoggerFactory.getLogger(ContactController.class);

    @Autowired
    private ContactService contactService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ContactResponse>>> getContacts(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {

        logger.info("GET /api/contacts - page={}, size={}, search={}", page, size, search);
        Long userId = resolveUserId(userDetails);
        Page<ContactResponse> contacts = contactService.getContacts(userId, page, size, search);
        return ResponseEntity.ok(ApiResponse.success("Contacts retrieved", contacts));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ContactResponse>> getContactById(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {

        logger.info("GET /api/contacts/{}", id);
        Long userId = resolveUserId(userDetails);
        ContactResponse contact = contactService.getContactById(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Contact retrieved", contact));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ContactResponse>> createContact(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ContactRequest request) {

        logger.info("POST /api/contacts");
        Long userId = resolveUserId(userDetails);
        ContactResponse contact = contactService.createContact(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Contact created successfully", contact));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ContactResponse>> updateContact(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ContactRequest request) {

        logger.info("PUT /api/contacts/{}", id);
        Long userId = resolveUserId(userDetails);
        ContactResponse contact = contactService.updateContact(id, userId, request);
        return ResponseEntity.ok(ApiResponse.success("Contact updated successfully", contact));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteContact(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {

        logger.info("DELETE /api/contacts/{}", id);
        Long userId = resolveUserId(userDetails);
        contactService.deleteContact(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Contact deleted successfully"));
    }

    private Long resolveUserId(UserDetails userDetails) {
        String username = userDetails.getUsername();
        return userRepository.findByEmail(username)
                .or(() -> userRepository.findByPhoneNumber(username))
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}
