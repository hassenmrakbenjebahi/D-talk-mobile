import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../constants';

const RejectedDesignCard = ({ design, onDelete }) => {
  // Handle API data structure
  const designName = design.name || design.title || 'Untitled Design';
  const rejectionReason = design.rejection_reason || design.rejectionReason || design.issue || 'Design violates community guidelines.';
  const designId = design.idDesign || design.id;
  const imagePath = design.imagePath;
  
  // Use API image if available, otherwise fallback to local image
  const imageSource = imagePath 
    ? { uri: `http://192.168.178.88:8089/api/v1/design/images/${imagePath}` }
    : require('../../assets/images/designs/elegant.png');

  return (
    <View style={styles.card}>
      {/* Image Section */}
      <View style={styles.imageContainer}>
        <Image 
          source={imageSource} 
          style={styles.designImage}
          defaultSource={require('../../assets/images/designs/elegant.png')}
        />
        <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(designId)}>
          <MaterialIcons name="delete" size={16} color="#999" />
        </TouchableOpacity>
      </View>

      {/* Content Section */}
      <View style={styles.content}>
        {/* Title */}
        <View style={styles.titleRow}>
          <Text style={styles.titleLabel}>Title:</Text>
          <Text style={styles.titleValue}>{designName}</Text>
        </View>

        {/* Rejected Status */}
        <Text style={styles.rejectedText}>Rejected</Text>

        {/* Issue Description */}
        <View style={styles.issueContainer}>
          <MaterialIcons name="warning" size={16} color={COLORS.ERROR} />
          <Text style={styles.issueText}>{rejectionReason}</Text>
        </View>

        {/* Date */}
        {design.updatedAt || design.createdAt ? (
          <Text style={styles.dateText}>
            Rejected on: {new Date(design.updatedAt || design.createdAt).toLocaleDateString()}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
  },
  designImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleLabel: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '500',
    marginRight: 8,
  },
  titleValue: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  rejectedText: {
    fontSize: 16,
    color: COLORS.ERROR,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  issueContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  issueText: {
    fontSize: 14,
    color: COLORS.ERROR,
    flex: 1,
    lineHeight: 20,
  },
  dateText: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
    fontStyle: 'italic',
  },
});

export default RejectedDesignCard;
