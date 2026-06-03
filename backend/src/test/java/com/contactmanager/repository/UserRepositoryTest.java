package com.contactmanager.repository;

import com.contactmanager.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    private User testUser;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
        testUser = User.builder()
                .firstName("Shayan")
                .lastName("Noorullah")
                .email("shayan@example.com")
                .phoneNumber("03001234567")
                .password("encodedPassword")
                .build();
        userRepository.save(testUser);
    }

    @Test
    void findByEmail_shouldReturnUser_whenEmailExists() {
        Optional<User> result = userRepository.findByEmail("shayan@example.com");

        assertThat(result).isPresent();
        assertThat(result.get().getFirstName()).isEqualTo("Shayan");
        assertThat(result.get().getLastName()).isEqualTo("Noorullah");
    }

    @Test
    void findByEmail_shouldReturnEmpty_whenEmailNotFound() {
        Optional<User> result = userRepository.findByEmail("notfound@example.com");

        assertThat(result).isEmpty();
    }

    @Test
    void findByPhoneNumber_shouldReturnUser_whenPhoneExists() {
        Optional<User> result = userRepository.findByPhoneNumber("03001234567");

        assertThat(result).isPresent();
        assertThat(result.get().getEmail()).isEqualTo("shayan@example.com");
    }

    @Test
    void findByPhoneNumber_shouldReturnEmpty_whenPhoneNotFound() {
        Optional<User> result = userRepository.findByPhoneNumber("00000000000");

        assertThat(result).isEmpty();
    }

    @Test
    void existsByEmail_shouldReturnTrue_whenEmailExists() {
        boolean exists = userRepository.existsByEmail("shayan@example.com");

        assertThat(exists).isTrue();
    }

    @Test
    void existsByEmail_shouldReturnFalse_whenEmailNotFound() {
        boolean exists = userRepository.existsByEmail("ghost@example.com");

        assertThat(exists).isFalse();
    }

    @Test
    void existsByPhoneNumber_shouldReturnTrue_whenPhoneExists() {
        boolean exists = userRepository.existsByPhoneNumber("03001234567");

        assertThat(exists).isTrue();
    }

    @Test
    void existsByPhoneNumber_shouldReturnFalse_whenPhoneNotFound() {
        boolean exists = userRepository.existsByPhoneNumber("09999999999");

        assertThat(exists).isFalse();
    }

    @Test
    void save_shouldPersistUser() {
        User newUser = User.builder()
                .firstName("Ali")
                .lastName("Khan")
                .email("ali@example.com")
                .password("password123")
                .build();

        User saved = userRepository.save(newUser);

        assertThat(saved.getId()).isNotNull();
        assertThat(userRepository.findById(saved.getId())).isPresent();
    }

    @Test
    void delete_shouldRemoveUser() {
        userRepository.delete(testUser);

        assertThat(userRepository.findByEmail("shayan@example.com")).isEmpty();
    }
}
