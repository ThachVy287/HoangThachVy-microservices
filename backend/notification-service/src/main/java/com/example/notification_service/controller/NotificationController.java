
package com.example.notification_service.controller;

import com.example.notification_service.consumer.NotificationConsumer;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationConsumer notificationConsumer;

    public NotificationController(NotificationConsumer notificationConsumer) {
        this.notificationConsumer = notificationConsumer;
    }

    @GetMapping
    public List<Map<String, Object>> getNotifications() {
        return notificationConsumer.getNotifications();
    }
}
