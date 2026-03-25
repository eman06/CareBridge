package com.carebridge.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.cloud.FirestoreClient;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.io.InputStream;

/**
 * Firebase Configuration
 *
 * Initializes Firebase Admin SDK and Firestore client.
 * Requires serviceAccountKey.json in the resources folder.
 *
 * @author Eman (Backend/DB Logic)
 */
@Configuration
@Slf4j
public class FirebaseConfig {

    @Value("${firebase.database-url:https://carebridge-project.firebaseio.com}")
    private String databaseUrl;

    /**
     * Initialize Firebase Admin SDK
     * This bean is created once and reused throughout the application
     */
    @Bean
    public FirebaseApp firebaseApp() throws IOException {
        if (FirebaseApp.getApps().isEmpty()) {
            InputStream serviceAccount = FirebaseConfig.class.getClassLoader()
                    .getResourceAsStream("serviceAccountKey.json");

            if (serviceAccount == null) {
                throw new IOException("serviceAccountKey.json not found in resources folder. " +
                        "Please download the Firebase service account key from the Firebase Console " +
                        "and place it in src/main/resources/serviceAccountKey.json");
            }

            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                    .setDatabaseUrl(databaseUrl)
                    .build();

            FirebaseApp.initializeApp(options);
            log.info("Firebase Admin SDK initialized successfully");
        }
        return FirebaseApp.getInstance();
    }

    /**
     * Provide Firestore client bean for dependency injection
     */
    @Bean
    public Firestore firestore() throws IOException {
        firebaseApp(); // Ensure Firebase is initialized first
        return FirestoreClient.getFirestore();
    }

}
