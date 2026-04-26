package com.contactmanager.controller;

import com.contactmanager.dto.ApiResponse;
import com.contactmanager.dto.ContactRequest;
import com.contactmanager.dto.ContactResponse;
import com.contactmanager.entity.User;
import com.contactmanager.repository.UserRepository;
import com.contactmanager.service.ContactService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ContactController.class)
class ContactControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ContactService contactService;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private com.contactmanager.config.JwtAuthenticationFilter jwtAuthenticationFilter;

    @MockBean
    private com.contactmanager.util.JwtUtil jwtUtil;

    @MockBean
    private com.contactmanager.config.CustomUserDetailsService userDetailsService;

    private ContactResponse sampleResponse;
    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .email("john@example.com")
                .firstName("John")
                .lastName("Doe")
                .password("encoded")
                .build();

        sampleResponse = ContactResponse.builder()
                .id(1L)
                .firstName("Jane")
                .lastName("Smith")
                .title("Manager")
                .emails(new ArrayList<>())
                .phones(new ArrayList<>())
                .build();

        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(testUser));
    }

    @Test
    @WithMockUser(username = "john@example.com")
    void getContacts_returnsOk() throws Exception {
        Page<ContactResponse> page = new PageImpl<>(List.of(sampleResponse));
        when(contactService.getContacts(eq(1L), eq(0), eq(10), isNull())).thenReturn(page);

        mockMvc.perform(get("/api/contacts")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(username = "john@example.com")
    void createContact_validRequest_returnsCreated() throws Exception {
        ContactRequest request = new ContactRequest();
        request.setFirstName("Jane");
        request.setLastName("Smith");

        when(contactService.createContact(eq(1L), any(ContactRequest.class))).thenReturn(sampleResponse);

        mockMvc.perform(post("/api/contacts")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.firstName").value("Jane"));
    }

    @Test
    @WithMockUser(username = "john@example.com")
    void deleteContact_validId_returnsOk() throws Exception {
        mockMvc.perform(delete("/api/contacts/1")
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
