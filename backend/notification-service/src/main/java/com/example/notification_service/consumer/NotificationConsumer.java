
package com.example.notification_service.consumer;

import com.example.notification_service.config.RabbitMQConfig;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class NotificationConsumer {

    private final List<Map<String, Object>> notifications =
            new CopyOnWriteArrayList<>();

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void receiveNotification(Map<String, Object> event) {

        notifications.add(Map.copyOf(event));

        String eventType = String.valueOf(event.get("eventType"));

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
