
package com.example.notification_service.consumer;

import com.example.notification_service.config.RabbitMQConfig;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class NotificationConsumer {

    private final List<Map<String, Object>> notifications =
            new CopyOnWriteArrayList<>();

    // Luu cac su kien da xu ly de tranh xu ly trung lap
    private final Set<String> processedEvents =
            ConcurrentHashMap.newKeySet();

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void receiveNotification(Map<String, Object> event) {

        String eventType = String.valueOf(event.get("eventType"));
        String contractCode = String.valueOf(event.get("contractCode"));

        // Tao khoa dinh danh cho tung su kien
        String eventKey = eventType + "_" + contractCode;

        // Neu su kien da ton tai thi bo qua
        if (!processedEvents.add(eventKey)) {
            System.out.println("Bo qua su kien trung lap: " + eventKey);
            return;
        }

        notifications.add(Map.copyOf(event));

        System.out.println("====================================");
        System.out.println("NOTIFICATION SERVICE - NHAN SU KIEN");

        if ("CONTRACT_CREATED".equals(eventType)) {
            System.out.println("Thong bao: Hop dong moi da duoc tao!");
        } else if ("CONTRACT_DELETED".equals(eventType)) {
            System.out.println("Thong bao: Hop dong da duoc xoa!");
        } else {
            System.out.println("Su kien khong xac dinh!");
        }

        System.out.println("Loai su kien: " + eventType);
        System.out.println("Du lieu: " + event);
        System.out.println("====================================");
    }

    public List<Map<String, Object>> getNotifications() {
        return new ArrayList<>(notifications);
    }
}
